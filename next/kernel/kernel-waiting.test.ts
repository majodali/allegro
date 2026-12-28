// Tests of the kernel through its interface: waiting on a cell, budgets
// and slices, the first of two answers, and sharing.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Untouched, Kernel, Place, PrimitiveDeclaration, Rest, Value } from "./interface.js";
import { createKernel } from "./create.js";
import { InterfaceError, LimitFailure } from "./interface.js";
import { Refusal } from "./interface.js";
import { load, type SavedProgram } from "./saved-program.js";
import { launch } from "../launch/launcher.js";
import { output } from "../launch/output.js";
import { building, byte, counting, form, hash, num, place, pure, sayer, setup, steps, text, whole, within } from "./kernel-testing.js";

// ---- Waiting ---------------------------------------------------------------------
//
// The kernel takes a computation up at the point where it stopped.

test("a deep computation that waits at its bottom is taken up there, and its value is the same", () => {
  const { k, call, kp, n32, value, less, more, none } = counting();
  const [down, n, e] = [k.symbol("t.down"), k.param("n"), k.param("e")];
  // down(n, e) = if n == 0 then e else 1 + down(n - 1, e): every level waits for the one below it.
  const downFn = k.composedFunction([n, e], call(kp("if"), call(none, n), e, call(more, call(down, call(less, n), e))));
  const depth = 20_000;
  const c = k.cell();
  const r = k.evaluate(within(k, [[down, downFn]], call(down, n32(depth), c)));
  assert.equal(r.ended, "complete");
  assert.equal(k.kind(r.value), "expression", "it waits");
  k.fill(c, n32(7), { hold: true });
  const a = k.advance();
  assert.equal(a.ended, "complete");
  assert.equal(value(k.current(r.value)), depth + 7);
  // "When information arrives, what waited on it is evaluated again": the kernel goes on
  // where it stopped and counts nothing twice.
  assert.equal(a.steps, 0);
});

test("two arguments that wait go on in the order their answers arrive", () => {
  const { k, add, call, said, say } = sayer();
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(add, call(say, c1), call(say, c2)));
  assert.equal(k.waiting().length, 2);
  k.fill(c2, byte(k, 2), { hold: true });
  k.fill(c1, byte(k, 1), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r.value)), 3);
  // "One task runs at a time, and a slice never changes what happens": answers are acted on
  // in the order they arrive.
  assert.deepEqual(said, [2, 1]);
});

test("a refutation ends an evaluation: an answer that comes later to another part of it does nothing", () => {
  const { k, add, call, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 84, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  const [c1, c2] = [k.cell(), k.cell()];
  // add(say(c1), fails(c2)): the second argument is refuted while the first still waits.
  const r = k.evaluate(call(add, call(say, c1), call(fails, c2)));
  assert.equal(r.refuted, false);
  k.fill(c2, byte(k, 0), { hold: true });
  const a = k.advance();
  assert.equal(a.refuted.length, 1, "the refutation is reported at once, though the first argument still waits");
  assert.equal(k.outcomeOf(k.current(r.value)), "refuted");
  assert.deepEqual(k.waiting(), [], "nothing waits for the first argument's answer any more");
  k.fill(c1, byte(k, 1), { hold: true });
  const later = k.advance();
  assert.deepEqual(said, [], "the effect that waited is never performed");
  assert.deepEqual(later.refuted, []);
});

test("a value two parts need is worked out once, and each part gets it", () => {
  const { k, add, call, said, say } = sayer();
  const x = k.symbol("t.x");
  const c = k.cell();
  // x = say(c); add(x, x)
  const r = k.evaluate(within(k, [[x, call(say, c)]], call(add, x, x)));
  assert.equal(k.waiting().length, 1);
  k.fill(c, byte(k, 21), { hold: true });
  k.advance();
  assert.deepEqual(said, [21], "said once");
  assert.equal(num(k, k.current(r.value)), 42);
});

test("a value still wanted is worked out, though the computation that began it was refuted", () => {
  const { k, add, call, kp, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 85, 1, (v) => v), run: () => { throw new Refusal("no"); } });
  const second = k.primitiveFunction({ purity: "pure", hash: hash(86), name: "second", arity: 2, run: (a) => a[1] });
  const x = k.symbol("t.x");
  const [c1, c2] = [k.cell(), k.cell()];
  // x = say(c1); second(attempt(add(x, fails(c2)), 1000), x)
  // The attempt begins x and is then refuted inside. The second argument still wants x.
  const r = k.evaluate(within(k, [[x, call(say, c1)]], call(second, call(kp("attempt"), call(add, x, call(fails, c2)), steps(k, 1000)), x)));
  k.fill(c2, byte(k, 0), { hold: true });
  assert.deepEqual(k.advance().refuted, [], "the refutation stays inside the attempt");
  assert.deepEqual(said, []);
  assert.equal(k.waiting().length, 1, "the evaluation still waits for x's answer");
  k.fill(c1, byte(k, 5), { hold: true });
  k.advance();
  assert.deepEqual(said, [5], "x's effect is performed, once");
  assert.equal(num(k, k.current(r.value)), 5);
});

test("what a then holds back is looked at ahead when the then comes to wait, and a refutation in it is the then's at once", () => {
  const { k, call, kp, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 87, 1, (v) => v), run: () => { throw new Refusal("no"); } });
  const c = k.cell();
  // then(say(c), fails(0)): the second is refuted whatever the first's answer is.
  const r = k.evaluate(call(kp("then"), call(say, c), call(fails, byte(k, 0))));
  assert.equal(r.refuted, true, "found while the first waits");
  k.fill(c, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [], "and the first, which the refuted evaluation no longer wants, is not gone on with");
});

test("what is held back will wait too: the cells it needs are among those the evaluation waits for", () => {
  const { k, call, kp, said, say } = sayer();
  const [c1, c2] = [k.cell(), k.cell()];
  // then(say(c1), say(c2)): the second is held, and it needs c2.
  const r = k.evaluate(call(kp("then"), call(say, c1), call(say, c2)));
  assert.equal(k.waiting().length, 2, "a launcher is told of both answers the evaluation needs");
  k.fill(c2, byte(k, 2), { hold: true });
  k.advance();
  assert.deepEqual(said, [], "the second is held until the first is over");
  assert.equal(k.waiting().length, 1);
  k.fill(c1, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2]);
  assert.equal(num(k, k.current(r.value)), 2);
});

test("an argument that comes out refuted refutes the call at once, while a later argument still waits", () => {
  const { k, add, call, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 88, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  const [c1, c2] = [k.cell(), k.cell()];
  // add(fails(c1), say(c2)): the first argument is refuted while the second still waits.
  const r = k.evaluate(call(add, call(fails, c1), call(say, c2)));
  k.fill(c1, byte(k, 0), { hold: true });
  const a = k.advance();
  assert.equal(a.refuted.length, 1, "reported when it arises, not when the second argument's answer comes");
  assert.equal(k.outcomeOf(k.current(r.value)), "refuted");
  k.fill(c2, byte(k, 2), { hold: true });
  k.advance();
  assert.deepEqual(said, [], "the second argument's effect is never performed");
});

test("an attempt that waits keeps the budget it has left", () => {
  const { k, add, call, kp } = setup();
  const c = k.cell();
  // attempt(then(c, 1 + 1 + 1 + 1), 6): three additions are held until c is known.
  const sum = call(add, call(add, call(add, byte(k, 1), byte(k, 1)), byte(k, 1)), byte(k, 1));
  const r = k.evaluate(call(kp("attempt"), call(kp("then"), c, sum), steps(k, 6)));
  assert.equal(r.ended, "complete");
  k.fill(c, byte(k, 0), { hold: true });
  assert.equal(k.advance().ended, "complete");
  const now = k.current(r.value);
  // "Limits are step budgets": a budget is never filled up again. Before it waited the
  // attempt spent four of its six steps: the then, and the three additions looked at
  // ahead. Two are left, and the three additions need three.
  assert.equal(form(k, now).form, "limit");
});

test("two evaluations refuted by answers that arrive together are both reported, and no effect is performed between them", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const [c1, c2, c3] = [k.cell(), k.cell(), k.cell()];
  k.evaluate(call(kp("claim"), call(isZero, c1)));
  k.evaluate(call(say, c2));
  k.evaluate(call(kp("claim"), call(isZero, c3)));
  k.fill(c1, byte(k, 7), { hold: true });
  k.fill(c2, byte(k, 2), { hold: true });
  k.fill(c3, byte(k, 9), { hold: true });
  const first = k.advance();
  assert.deepEqual(said, [], "the effect that arrived after the first refutation is held");
  const second = k.advance();
  assert.deepEqual(said, [2], "a later call goes on");
  assert.equal(first.refuted.length + second.refuted.length, 2, "both refutations are reported");
  // The kernel cannot look ahead into a computation it has suspended: it leaves what is in
  // line where it is, and the second refutation is reported by the call that takes it up.
  assert.equal(first.refuted.length, 1);
});

// ---- Budgets and slices ------------------------------------------------------------
//
// "Limits are step budgets": a budget bounds the whole work of an evaluation and is never
// filled up again; a slice bounds one call, and pauses.

/** go(n) = if n == 0 then 0 else then(note(n), go(n - 1)): an effect at every turn. */
function noting() {
  const base = counting();
  const { k, call, kp, less, none, n32, value } = base;
  const noted: number[] = [];
  const note = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a) => (noted.push(value(a[0])), a[0]) });
  const [go, n] = [k.symbol("t.go"), k.param("n")];
  const goFn = k.composedFunction([n], call(kp("if"), call(none, n), n32(0), call(kp("then"), call(note, n), call(go, call(less, n)))));
  const program = (turns: number) => within(k, [[go, goFn]], call(go, n32(turns)));
  const down = (turns: number) => Array.from({ length: turns }, (_x, i) => turns - i);
  return { ...base, noted, note, program, down };
}

test("a slice pauses a call and the next goes on: the effects, their order and the count of steps are those of one call", () => {
  const whole = noting();
  const all = whole.k.evaluate(whole.program(40));
  assert.equal(all.ended, "complete");
  assert.deepEqual(whole.noted, whole.down(40));

  const { k, noted, program, down, value } = noting();
  const first = k.evaluate(program(40), { slice: 25 });
  assert.equal(first.ended, "paused");
  assert.equal(k.kind(first.value), "expression", "what is given stands for the value");
  assert.ok(noted.length > 0 && noted.length < 40, "some of the effects are performed, and not all");
  let [calls, steps] = [1, first.steps];
  for (;;) {
    const a = k.advance({ slice: 25 });
    calls++;
    steps += a.steps;
    if (a.ended === "complete") break;
    assert.equal(a.ended, "paused");
    assert.ok(calls < 100);
  }
  assert.ok(calls > 3, "it took several calls");
  assert.deepEqual(noted, down(40), "every effect once, in the order of one call");
  assert.equal(steps, all.steps, "pausing costs no step");
  assert.equal(value(k.current(first.value)), 0);
  assert.deepEqual(k.advance(), { ended: "complete", steps: 0, refuted: [], claims: [] });
});

test("a call counts at most a little more than its slice", () => {
  const { k, program } = noting();
  const first = k.evaluate(program(200), { slice: 50 });
  assert.equal(first.ended, "paused");
  assert.ok(first.steps >= 50 && first.steps < 60, `a slice of 50 counted ${first.steps}`);
});

test("a paused task is the first to go on, before one whose answer arrived meanwhile", () => {
  const { k, call, noted, note, program, n32 } = noting();
  const c = k.cell();
  k.evaluate(call(note, c));
  // The answer is in line before the other evaluation is begun, and paused.
  k.fill(c, n32(999), { hold: true });
  const paused = k.evaluate(program(30), { slice: 25 });
  assert.equal(paused.ended, "paused");
  const before = noted.length;
  assert.equal(k.advance().ended, "complete");
  assert.equal(noted.length, 31);
  assert.equal(noted[noted.length - 1], 999, "the answer that arrived is acted on after the paused task is over");
  assert.ok(before < 30);
});

test("a recursion is paused at any depth and gone on with", () => {
  const { k, call, kp, n32, value, less, more, none } = counting();
  const [down, n] = [k.symbol("t.down"), k.param("n")];
  const downFn = k.composedFunction([n], call(kp("if"), call(none, n), n32(0), call(more, call(down, call(less, n)))));
  const r = k.evaluate(within(k, [[down, downFn]], call(down, n32(3_000))), { slice: 1_000 });
  assert.equal(r.ended, "paused");
  let calls = 1;
  while (k.advance({ slice: 1_000 }).ended === "paused") assert.ok(++calls < 100);
  assert.ok(calls >= 10);
  assert.equal(value(k.current(r.value)), 3_000);
});

test("an attempt's budget runs across pauses: its answer is the one a single call gives", () => {
  const run = (budget: number, slice: number | undefined) => {
    const { k, call, kp, program } = noting();
    const r = k.evaluate(call(kp("attempt"), program(20), steps(k, budget)), slice === undefined ? undefined : { slice });
    while (slice !== undefined && k.advance({ slice }).ended === "paused");
    const now = k.current(r.value);
    return k.kind(now) === "structure" ? form(k, now).form : "value";
  };
  assert.equal(run(1_000, undefined), "value");
  assert.equal(run(1_000, 15), "value");
  assert.equal(run(60, undefined), "limit");
  assert.equal(run(60, 15), "limit", "the attempt's budget is not filled up again by a new call");
});

test("a budget is the evaluation's: work done for it later counts against what is left", () => {
  const { k, call, kp, noted, program, n32 } = noting();
  const c = k.cell();
  // then(c, go(10)): the then and what it looks at ahead are counted now, the ten turns when c comes.
  const r = k.evaluate(call(kp("then"), c, program(10)), { steps: 30 });
  assert.equal(r.ended, "complete");
  assert.ok(r.steps < 30);
  k.fill(c, n32(0), { hold: true });
  const a = k.advance();
  assert.equal(a.ended, "complete", "the call itself had no limit");
  assert.deepEqual(a.limited, [r.value], "the evaluation is over, at its limit, and the call says which");
  assert.ok(noted.length > 0 && noted.length < 10, "it went as far as its budget");
  assert.equal(a.steps, 30 - r.steps, "all that was left of the budget, and no more");
  const stopped = noted.length;
  assert.deepEqual(k.advance(), { ended: "complete", steps: 0, refuted: [], claims: [] }, "it is not gone on with");
  assert.equal(noted.length, stopped);
});

test("a spent budget drops what the evaluation had waiting, and another evaluation goes on", () => {
  const { k, call, kp, noted, note, program, n32 } = noting();
  const [c1, c2, c3] = [k.cell(), k.cell(), k.cell()];
  // also(then(c2, go(10)), also(note(c1), 0)): the value is 0 at once, and two pieces of
  // work are left going, one waiting for c2 and one for c1.
  const r = k.evaluate(call(kp("also"), call(kp("then"), c2, program(10)), call(kp("also"), call(note, c1), n32(0))), { steps: 30 });
  assert.equal(r.ended, "complete");
  k.evaluate(call(note, c3));
  assert.equal(k.waiting().length, 3);
  // Both answers are in line when the budget is spent on the first.
  k.fill(c2, n32(0), { hold: true });
  k.fill(c1, n32(777), { hold: true });
  const a = k.advance();
  assert.deepEqual(a.limited, [r.value], "the evaluation is named by the value it gave");
  assert.ok(!noted.includes(777), "the answer already in line for the evaluation that is over is dropped");
  assert.deepEqual(k.waiting(), [c3], "the first evaluation waits for nothing any more");
  const stopped = noted.length;
  k.fill(c3, n32(888), { hold: true });
  k.advance();
  assert.deepEqual(noted.slice(stopped), [888], "the other evaluation's answer is acted on");
});

test("what is left of a budget goes down with every call that works for the evaluation", () => {
  const { k, call, kp, noted, program, n32 } = noting();
  const [c1, c2] = [k.cell(), k.cell()];
  // then(c1, then(go(2), then(c2, go(2)))): two turns when c1 comes, two more when c2 comes.
  const body = call(kp("then"), c1, call(kp("then"), program(2), call(kp("then"), c2, program(2))));
  const free = k.evaluate(body);
  k.fill(c1, n32(0), { hold: true });
  const first = k.advance().steps;
  k.fill(c2, n32(0), { hold: true });
  const second = k.advance().steps;
  assert.deepEqual(noted, [2, 1, 2, 1]);
  assert.ok(first > 0 && second > 1);
  // The same again, with a budget that the first two calls leave one step short for the third.
  noted.length = 0;
  const [d1, d2] = [k.cell(), k.cell()];
  const tight = k.evaluate(call(kp("then"), d1, call(kp("then"), program(2), call(kp("then"), d2, program(2)))), { steps: free.steps + first + second - 1 });
  k.fill(d1, n32(0), { hold: true });
  assert.equal(k.advance().limited, undefined, "the second call fits in what the first left");
  k.fill(d2, n32(0), { hold: true });
  assert.deepEqual(k.advance().limited, [tight.value], "the third does not: each call was counted");
});

// ---- One interface ---------------------------------------------------------------------

test("evaluate needs no scope, and its second argument is the limits", () => {
  const { k, add, call } = setup();
  assert.equal(num(k, k.evaluate(call(add, byte(k, 20), byte(k, 22))).value), 42);
  assert.equal(k.evaluate(call(add, byte(k, 20), byte(k, 22)), { steps: 0 }).ended, "limit");
});

test("a fill that does not hold takes up what waited, and returns what advance returns", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(say, c1));
  const done = k.fill(c1, byte(k, 7), { hold: false });
  assert.deepEqual(said, [7], "the effect that waited is performed by the call that brought the answer");
  assert.equal(done.ended, "complete");
  assert.deepEqual(done.refuted, []);
  assert.equal(num(k, k.current(r.value)), 7);
  assert.deepEqual(k.advance(), { ended: "complete", steps: 0, refuted: [], claims: [] }, "nothing is left for advance");
  // A refutation the answer leads to, and the claim's record, come back from the fill.
  const claim = call(kp("claim"), call(isZero, c2));
  k.evaluate(claim);
  const wrong = k.fill(c2, byte(k, 3), { hold: false });
  assert.equal(wrong.refuted.length, 1);
  assert.equal(wrong.claims.length, 1);
  assert.equal(wrong.claims[0].refuted, 1);
});

test("a fill that holds only records, and several are acted on in the order they were filled", () => {
  const { k, call, said, say } = sayer();
  const [c1, c2, c3] = [k.cell(), k.cell(), k.cell()];
  k.evaluate(call(say, c1));
  k.evaluate(call(say, c2));
  k.evaluate(call(say, c3));
  const held = k.fill(c2, byte(k, 2), { hold: true });
  assert.deepEqual(held, { ended: "complete", steps: 0, refuted: [], claims: [] }, "it says that nothing was done");
  k.fill(c1, byte(k, 1), { hold: true });
  assert.deepEqual(said, []);
  // A fill that does not hold goes on with what was held before it, in the order of the fills.
  // Leaving `hold` out does not hold.
  k.fill(c3, byte(k, 3));
  assert.deepEqual(said, [2, 1, 3]);
});

test("a fill is bounded by the budget of the evaluation it works for", () => {
  const { k, call, kp, noted, program, n32 } = noting();
  const c = k.cell();
  const r = k.evaluate(call(kp("then"), c, program(10)), { steps: 30 });
  const a = k.fill(c, n32(0), { hold: false });
  assert.deepEqual(a.limited, [r.value]);
  assert.ok(noted.length > 0 && noted.length < 10);
  assert.equal(a.steps, 30 - r.steps);
});

test("the interface is version 2: the older forms are gone", () => {
  const k = createKernel();
  assert.equal(k.interfaceVersion, 3);
  assert.equal("scope" in k, false, "a kernel has no scope to give");
});

// ---- The first of two answers -----------------------------------------------------------
//
// "The first of two answers is one kernel primitive".

test("first gives the value of whichever argument is known first, and the other's work is dropped", () => {
  const { k, call, kp, said, say } = sayer();
  // Known at once: the first written, and the second is not even begun.
  assert.equal(num(k, k.evaluate(call(kp("first"), byte(k, 1), call(say, byte(k, 2)))).value), 1);
  assert.deepEqual(said, []);
  // The first written waits, the second is known at once.
  const c0 = k.cell();
  assert.equal(num(k, k.evaluate(call(kp("first"), call(say, c0), byte(k, 9))).value), 9);
  assert.deepEqual(k.waiting(), [], "the argument that lost waits for nothing any more");
  // Both wait. The second's answer arrives first.
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(kp("first"), call(say, c1), call(say, c2)));
  assert.equal(k.kind(r.value), "expression");
  assert.equal(k.waiting().length, 2);
  k.fill(c2, byte(k, 2), { hold: false });
  assert.equal(num(k, k.current(r.value)), 2);
  assert.deepEqual(said, [2]);
  assert.deepEqual(k.waiting(), [], "nothing waits for the other answer: a launcher may abort the operation behind it");
  k.fill(c1, byte(k, 1), { hold: false });
  assert.deepEqual(said, [2], "the effect of the argument that lost is never performed");
});

test("two answers filled before one call: first takes the one that arrived first", () => {
  const { k, call, kp, said, say } = sayer();
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(kp("first"), call(say, c1), call(say, c2)));
  k.fill(c2, byte(k, 2), { hold: true });
  k.fill(c1, byte(k, 1), { hold: true });
  k.advance();
  // "One task runs at a time, and a slice never changes what happens": what happens never
  // follows from how many answers were filled before the kernel was called.
  assert.equal(num(k, k.current(r.value)), 2);
  assert.deepEqual(said, [2]);
});

test("a value with a name goes on when it loses in first: something else may read it", () => {
  const { k, add, call, kp, said, say } = sayer();
  const x = k.symbol("t.x");
  const [c1, c2] = [k.cell(), k.cell()];
  // x = say(c1); add(first(x, c2), x)
  const r = k.evaluate(within(k, [[x, call(say, c1)]], call(add, call(kp("first"), x, c2), x)));
  k.fill(c2, byte(k, 5), { hold: false });
  assert.deepEqual(said, []);
  assert.equal(k.waiting().length, 1, "x lost, and its answer is still waited for");
  assert.deepEqual(k.kept(), [], "waited for by the part that reads x, so it is not among those only kept");
  k.fill(c1, byte(k, 7), { hold: false });
  assert.deepEqual(said, [7], "x is worked out once");
  assert.equal(num(k, k.current(r.value)), 12);
});

test("a request written inside first is cancelled when it loses, and one bound to a name before is kept", () => {
  const { k, call, kp } = sayer();
  const cells: Value[] = [];
  const ask = k.primitiveFunction({ purity: "effectful", capability: "net", part: "get", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  const [x, timer] = [k.symbol("t.x"), k.cell()];
  // Written inside: first(ask(), timer).
  k.evaluate(call(kp("first"), call(ask), timer));
  assert.equal(k.waiting().length, 2);
  // Bound before: x = ask(); first(x, other). Nothing reads x afterwards, and it is kept all the same.
  const other = k.cell();
  k.evaluate(within(k, [[x, call(ask)]], call(kp("first"), x, other)));
  assert.equal(cells.length, 2);
  k.fill(timer, byte(k, 0), { hold: false });
  k.fill(other, byte(k, 0), { hold: false });
  assert.deepEqual(k.waiting(), [], "neither is waited for: the run is over when its value is known");
  // The request with a name is kept, so a launcher does not abort it: something may read the name.
  assert.deepEqual(k.kept(), [cells[1]], "the request written inside first is not kept");
});

test("an argument of first that comes out refuted refutes it, and the other's effect is not performed", () => {
  const { k, call, kp, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 89, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(kp("first"), call(fails, c1), call(say, c2)));
  const a = k.fill(c1, byte(k, 0), { hold: false });
  assert.equal(a.refuted.length, 1);
  assert.equal(k.outcomeOf(k.current(r.value)), "refuted");
  k.fill(c2, byte(k, 2), { hold: false });
  assert.deepEqual(said, []);
});

test("first of two things no answer will come for is left as an expression", () => {
  const { k, call, kp } = setup();
  const [p, q] = [k.param("p"), k.param("q")];
  assert.equal(k.kind(k.evaluate(call(kp("first"), p, q)).value), "expression");
  assert.equal(num(k, k.evaluate(call(kp("first"), p, byte(k, 3))).value), 3, "the one that is known gives the value");
  // Held back by a then, it is looked at ahead like anything else.
  const fails = k.primitiveFunction({ ...pure("fails", 90, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  assert.equal(k.evaluate(call(kp("then"), k.cell(), call(kp("first"), call(fails, byte(k, 0)), byte(k, 1)))).refuted, true);
});

test("first inside a recursion: a timeout on every turn, and each turn's loser is dropped", () => {
  const { k, call, kp, n32, value, less, none } = counting();
  const cells: Value[] = [];
  const ask = k.primitiveFunction({ purity: "effectful", capability: "net", part: "get", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  const [go, n] = [k.symbol("t.go"), k.param("n")];
  // go(n) = if n == 0 then 0 else then(first(ask(), ask()), go(n - 1))
  const goFn = k.composedFunction([n], call(kp("if"), call(none, n), n32(0), call(kp("then"), call(kp("first"), call(ask), call(ask)), call(go, call(less, n)))));
  const r = k.evaluate(within(k, [[go, goFn]], call(go, n32(5))));
  for (let turn = 0; turn < 5; turn++) {
    assert.equal(cells.length, 2 * (turn + 1));
    assert.equal(k.waiting().length, 2, "only this turn's two requests are waited for");
    // The second request of the turn answers.
    k.fill(cells[2 * turn + 1] as never, n32(1), { hold: false });
  }
  assert.equal(value(k.current(r.value)), 0);
  assert.deepEqual(k.waiting(), []);
});

test("a named value whose own work was begun goes on with it after it loses in first", () => {
  const { k, call, kp, said, say } = sayer();
  const x = k.symbol("t.x");
  const [c1, c2] = [k.cell(), k.cell()];
  // x = say(c1); first(x, c2). Reading x begins say(c1), which waits. Then c2 arrives.
  const r = k.evaluate(within(k, [[x, call(say, c1)]], call(kp("first"), x, c2)));
  k.fill(c2, byte(k, 5), { hold: false });
  assert.equal(num(k, k.current(r.value)), 5);
  assert.deepEqual(said, []);
  // The work of a named value that lost is not done unless something
  // reads the value, and its answer is kept.
  assert.deepEqual(k.waiting(), [], "nothing waits for its answer");
  assert.deepEqual(k.kept(), [c1], "the answer is kept");
  k.fill(c1, byte(k, 1), { hold: false });
  assert.deepEqual(said, [], "nothing read x, so its work is not done");
  assert.deepEqual(k.kept(), []);
});

test("a value two requests deep that loses in first: both its answers are kept", () => {
  const { k, add, call, kp } = sayer();
  const cells: Value[] = [];
  const ask = k.primitiveFunction({ purity: "effectful", capability: "net", part: "get", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  const [x, timer] = [k.symbol("t.x"), k.cell()];
  // x = add(ask(), ask()); first(x, timer)
  k.evaluate(within(k, [[x, call(add, call(ask), call(ask))]], call(kp("first"), x, timer)));
  assert.equal(k.waiting().length, 3);
  k.fill(timer, byte(k, 0), { hold: false });
  assert.deepEqual(k.waiting(), []);
  assert.deepEqual(new Set(k.kept()), new Set(cells));
});

test("a claim held back by a claim that waits is counted as waiting until it is decided, and not after", () => {
  const { k, isZero, call, kp, say } = sayer();
  const c = k.cell();
  // The held claim is on an effect, which is not performed ahead: so it waits while it is held.
  const [holder, held] = [call(kp("claim"), call(isZero, c)), call(kp("claim"), call(isZero, call(say, byte(k, 0))))];
  const r = k.evaluate(call(kp("also"), holder, held));
  const waitingOf = (records: readonly { claim: Value; waiting: number; decided: number }[], claim: Value) => records.find((x) => x.claim === claim);
  assert.equal(waitingOf(r.claims, held)?.waiting, 1, "held, it waits");
  const a = k.fill(c, byte(k, 0), { hold: false });
  // The level goes back to 0: no evaluation of either claim waits.
  assert.deepEqual([waitingOf(a.claims, held)?.decided, waitingOf(a.claims, held)?.waiting], [1, 0]);
  assert.deepEqual([waitingOf(a.claims, holder)?.decided, waitingOf(a.claims, holder)?.waiting], [1, 0]);
});

test("building a list entry by entry costs about its size", () => {
  const { k, call, kp, n32, value, list } = building();
  const stepsFor = (size: number) => {
    const r = k.evaluate(call(kp("count"), list(size)));
    assert.equal(r.ended, "complete");
    assert.equal(k.bitsOf(r.value).bytes.reduce((a, b) => a * 256 + b, 0), size);
    return r.steps;
  };
  const [small, large] = [stepsFor(5_000), stepsFor(40_000)];
  assert.ok(large < small * 8.2, `eight times the entries cost ${(large / small).toFixed(2)} times the steps`);
  assert.ok(large < 40_000 * 12, `${large} steps for 40,000 entries`);
  // The entries are in the order put, and each is read by its place.
  const size = 20_000;
  const at = (place: number) => value(k.evaluate(call(kp("get"), list(size), n32(place))).value);
  assert.deepEqual([at(0), at(1), at(size - 1)], [size, size - 1, 1]);
});

test("structures that share entries do not see each other's", () => {
  const { k, call, kp } = setup();
  const [base, a, b, c, name] = [k.symbol("t.base"), k.symbol("t.a"), k.symbol("t.b"), k.symbol("t.c"), k.symbolData("t.name")];
  const none = k.structure([]);
  const put = (target: Value, key: Value, value: Value) => call(kp("put"), target, key, value);
  // base = put(put([], [], 1), [], 2);  a = put(base, [], 3);  b = put(base, [], 4);  c = put(a, `name, 5)
  const program = (body: Value) => within(k, [[base, put(put(none, none, byte(k, 1)), none, byte(k, 2))], [a, put(base, none, byte(k, 3))], [b, put(base, none, byte(k, 4))], [c, put(a, name, byte(k, 5))]], body);
  const read = (body: Value) => num(k, k.evaluate(program(body)).value);
  const count = (s: Value) => k.bitsOf(k.evaluate(program(call(kp("count"), s))).value).bytes.reduce((x, y) => x * 256 + y, 0);
  // All four in one evaluation, a before b: each has its own third entry.
  const all = whole(k, program(k.structure([[null, call(kp("get"), a, byte(k, 2))], [null, call(kp("get"), b, byte(k, 2))], [null, call(kp("count"), base)], [null, call(kp("get"), c, name)], [null, call(kp("count"), a)]])));
  const entries = k.entriesOf(all.value).map(([, v]) => k.bitsOf(k.current(v)).bytes.reduce((x, y) => x * 256 + y, 0));
  assert.deepEqual(entries, [3, 4, 2, 5, 3], "a's third, b's third, base still has two, c's named entry, a still has three");
  // Read whole by a host, after the others were made from it: base has its own two entries and no more.
  const both = whole(k, program(k.structure([[null, a], [null, c], [null, base]])));
  assert.deepEqual(k.entriesOf(both.value).map(([, v]) => k.entriesOf(k.current(v)).length), [3, 4, 2]);
  // The entry c has under a name is not in a, which c was made from.
  assert.equal(k.evaluate(program(call(kp("then"), call(kp("get"), c, name), call(kp("get"), a, name)))).refuted, true);
  assert.equal(read(call(kp("get"), b, byte(k, 1))), 2);
  assert.equal(count(c), 4);
  // An entry put in place of another leaves the structure it was put on as it was.
  const [s, t] = [k.symbol("t.s"), k.symbol("t.t")];
  const replaced = k.evaluate(within(k, [[s, put(put(none, name, byte(k, 1)), none, byte(k, 2))], [t, put(s, name, byte(k, 9))]], call(kp("join"), call(kp("get"), s, name), call(kp("get"), t, name))));
  assert.deepEqual([...k.bitsOf(replaced.value).bytes], [1, 9]);
  // A structure written in the text is never added to: two puts on it give two structures of two entries.
  const lit = k.structure([[null, byte(k, 7)]]);
  const two = k.evaluate(call(kp("join"), call(kp("get"), put(lit, none, byte(k, 8)), byte(k, 1)), call(kp("get"), put(lit, none, byte(k, 9)), byte(k, 1))));
  assert.deepEqual([...k.bitsOf(two.value).bytes], [8, 9]);
  assert.equal(k.entriesOf(lit).length, 1);
});

test("a private entry has no place in a structure that shares its entries", () => {
  const { k, call, kp } = setup();
  const [key, c] = [k.param("key"), k.param("c")];
  // One module: (key, c) => put(put(put([], [], 1), key, 2), [], 3)
  const none = k.structure([]);
  const m = k.module(k.composedFunction([key, c], call(kp("put"), call(kp("put"), call(kp("put"), none, none, byte(k, 1)), key, byte(k, 2)), none, byte(k, 3))), 1, [{ role: "input", name: "c" }]);
  const made = call(m, byte(k, 0));
  assert.equal(k.bitsOf(k.evaluate(call(kp("count"), made)).value).bytes.reduce((x, y) => x * 256 + y, 0), 2, "the private entry is not counted");
  assert.equal(num(k, k.evaluate(call(kp("get"), made, byte(k, 1))).value), 3, "and the entry after it is at place 1");
});

test("a part of a bits value and two joined give what copying gives", () => {
  const { k, call, kp } = setup();
  const text = (t: string) => k.bits(new TextEncoder().encode(t));
  const read = (e: Value) => new TextDecoder().decode(k.bitsOf(k.evaluate(e).value).bytes);
  const n = (x: number) => steps(k, x);
  const slice = (v: Value, from: number, count: number) => call(kp("slice"), v, n(from * 8), n(count * 8));
  const join = (a: Value, b: Value) => call(kp("join"), a, b);
  const abc = text("abcdefghij");
  assert.equal(read(slice(slice(abc, 2, 6), 1, 3)), "def", "a part of a part");
  assert.equal(read(join(slice(abc, 7, 3), slice(abc, 0, 2))), "hijab", "parts joined");
  assert.equal(read(slice(join(join(abc, abc), abc), 8, 14)), "ijabcdefghijab", "a part across three joined");
  assert.equal(read(join(abc, text(""))), "abcdefghij");
  assert.equal(num(k, k.evaluate(call(kp("same"), join(slice(abc, 0, 5), slice(abc, 5, 5)), abc)).value), 1, "the same bits, however they were put together");
  // Bits that are not whole bytes are joined and taken apart as before.
  const three = k.bits(Uint8Array.of(0b101), 3);
  const six = k.evaluate(join(three, three)).value;
  assert.deepEqual(k.bitsOf(six), { bytes: Uint8Array.of(0b101101), bitLength: 6 });
  assert.deepEqual(k.bitsOf(k.evaluate(call(kp("slice"), join(abc, three), n(80), n(3))).value), { bytes: Uint8Array.of(0b101), bitLength: 3 });
  // A part of more than a byte that begins inside one: 12 bits from place 2 of 0001 0110 1110 0101 are 0101 1011 1001.
  const sixteen = k.bits(Uint8Array.of(0b00010110, 0b11100101));
  assert.deepEqual(k.bitsOf(k.evaluate(call(kp("slice"), sixteen, n(2), n(12))).value), { bytes: Uint8Array.of(0b0101, 0b10111001), bitLength: 12 });
  // A part of a value that is itself not whole bytes: 2 bits from place 1 of 101 are 01.
  assert.deepEqual(k.bitsOf(k.evaluate(call(kp("slice"), three, n(1), n(2))).value), { bytes: Uint8Array.of(0b01), bitLength: 2 });
  // Two values that are not whole bytes are the same where every bit is, the first among them.
  const same = (a: Value, b: Value) => num(k, k.evaluate(call(kp("same"), a, b)).value);
  assert.equal(same(three, k.bits(Uint8Array.of(0b101), 3)), 1);
  assert.equal(same(three, k.bits(Uint8Array.of(0b001), 3)), 0, "they differ in the first bit");
  assert.equal(same(three, k.bits(Uint8Array.of(0b100), 3)), 0, "they differ in the last bit");
  assert.equal(same(three, k.bits(Uint8Array.of(0b111), 3)), 0, "they differ in the middle bit");
  // The value a part was taken from is unchanged.
  assert.equal(new TextDecoder().decode(k.bitsOf(abc).bytes), "abcdefghij");
});

test("a text built by joining many pieces costs about its size, and is laid out once", () => {
  const { k, call, kp, n32, less, none } = counting();
  const piece = k.bits(new TextEncoder().encode("ab"));
  const [grow, n, out] = [k.symbol("t.grow"), k.param("n"), k.param("out")];
  // grow(n, out) = if n == 0 then out else grow(n - 1, join(out, "ab"))
  const growFn = k.composedFunction([n, out], call(kp("if"), call(none, n), out, call(grow, call(less, n), call(kp("join"), out, piece))));
  const grown = (size: number) => k.evaluate(within(k, [[grow, growFn]], call(grow, n32(size), k.bits(new Uint8Array(0)))));
  const size = 50_000;
  const r = grown(size);
  assert.equal(r.ended, "complete");
  const bytes = k.bitsOf(r.value).bytes;
  assert.equal(bytes.length, 2 * size);
  assert.ok(bytes.every((b, i) => b === (i % 2 === 0 ? 0x61 : 0x62)));
  assert.ok(r.steps < size * 12, `${r.steps} steps for ${size} pieces`);
  const [small, large] = [grown(5_000).steps, grown(40_000).steps];
  assert.ok(large < small * 8.2, `eight times the pieces cost ${(large / small).toFixed(2)} times the steps`);
});

test("a claim rests on what its value came through: a name, an argument, and a call inside both", () => {
  const { k, isZero, call, kp } = setup();
  const probe = k.primitiveFunction({ purity: "effectful", capability: "probe", part: "read", arity: 0, run: (_a, c) => c.bits(Uint8Array.of(0)) });
  const [x, a] = [k.symbol("t.x"), k.param("a")];
  const onCapability = (r: { claims: readonly { restsOn: readonly Rest[] }[] }) => r.claims.map((c) => c.restsOn.some((rest) => rest.kind === "capability" && rest.capability === "probe"));
  // Through a name: x = probe(); claim(isZero(x)).
  assert.deepEqual(onCapability(k.evaluate(within(k, [[x, call(probe)]], call(kp("claim"), call(isZero, x))))), [true]);
  // Through an argument: (a => claim(isZero(a)))(probe()).
  assert.deepEqual(onCapability(k.evaluate(call(k.composedFunction([a], call(kp("claim"), call(isZero, a))), call(probe)))), [true]);
  // Through both, and a second name: x = probe(); y = x; (a => claim(isZero(a)))(y).
  const y = k.symbol("t.y");
  assert.deepEqual(onCapability(k.evaluate(within(k, [[x, call(probe)], [y, x]], call(k.composedFunction([a], call(kp("claim"), call(isZero, a))), y)))), [true]);
});

test("a host that reads a result pays from the budget of the evaluation that made it, and is refused where that does not cover it", () => {
  const { k, call, kp } = setup();
  const kib = k.bits(new Uint8Array(1024).fill(0x61));
  const twice = k.param("x");
  const double = k.composedFunction([twice], call(kp("join"), twice, twice));
  const doubled = (times: number) => {
    let grown: Value = kib;
    for (let i = 0; i < times; i++) grown = call(double, grown);
    return grown;
  };
  // A thousand million bytes, made in a few hundred steps under a budget of a thousand.
  const huge = k.evaluate(doubled(20), { steps: 1_000 });
  assert.equal(huge.ended, "complete");
  assert.equal(k.bitsOf(huge.value).bitLength, 8192 * 2 ** 20, "the length is read, and nothing is laid out");
  // Another evaluation, with no budget, runs in between: the read is still the first one's to pay.
  k.evaluate(call(kp("join"), kib, kib));
  assert.throws(() => k.bitsOf(huge.value).bytes, (e: unknown) => e instanceof LimitFailure && e.bits === 8192 * 2 ** 20, "the bytes are not laid out");
  assert.throws(() => k.bitsOf(huge.value).bytes, LimitFailure, "nor at a second try: the evaluation is over");
  // With no budget, a host reads what it likes, and a second read lays nothing out.
  const free = k.evaluate(doubled(4)).value;
  assert.equal(k.bitsOf(free).bytes.length, 16 * 1024);
  assert.equal(k.bitsOf(free).bytes, k.bitsOf(free).bytes);
});

test("a host's read is counted against the evaluation: work left for it then has less to go on", () => {
  const run = (read: boolean) => {
    const { k, call, kp, noted, program, n32 } = noting();
    const kib = k.bits(new Uint8Array(1024).fill(0x61));
    const c = k.cell();
    // also(then(c, go(10)), join(kib, kib)): the joined value is given at once, and ten turns are left for when c comes.
    const r = k.evaluate(call(kp("also"), call(kp("then"), c, program(10)), call(kp("join"), kib, kib)), { steps: 300 });
    assert.equal(r.ended, "complete");
    // Laying out 2048 bytes is 256 steps.
    if (read) assert.equal(k.bitsOf(r.value).bytes.length, 2048);
    const a = k.fill(c, n32(0));
    return { limited: a.limited?.length ?? 0, turns: noted.length };
  };
  assert.deepEqual(run(false), { limited: 0, turns: 10 }, "unread, the budget covers the ten turns");
  const after = run(true);
  assert.equal(after.limited, 1, "read, what is left does not");
  assert.ok(after.turns < 10);
});
