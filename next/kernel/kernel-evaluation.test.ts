// Tests of the kernel through its interface: the claims of a call,
// recursion, statements, failures, refutations, assumptions, streams,
// depth and loops.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Kernel, Value } from "./interface.js";
import { Refusal } from "./interface.js";
import { byte, counting, num, pure, sayer, setup, steps, truth, within } from "./kernel-testing.js";

// ---- The claims of a call ---------

test("a call lists its claims: one record for each claim as written, however often it was evaluated", () => {
  const { k, isZero, call, kp } = setup();
  const n = k.param("n");
  const written = call(kp("claim"), call(isZero, n));
  const f = k.composedFunction([n], call(kp("then"), written, n));
  const three = k.evaluate(call(kp("then"), call(f, byte(k, 0)), call(kp("then"), call(f, byte(k, 0)), call(f, byte(k, 0)))));
  assert.equal(three.claims.length, 1, "one written claim, one record");
  const [record] = three.claims;
  assert.equal(record.claim, written, "the claim as written, by the handle the host made");
  assert.deepEqual([record.decided, record.assumed, record.undecided, record.refuted, record.waiting], [3, 0, 0, 0, 0]);
  assert.ok(record.restsOn.some((r) => r.kind === "primitive"), "what the outcomes rest on");
  assert.equal(record.module, undefined, "no module wrote it");
  // A refuted evaluation is counted, with its reason. The counts are of this call alone.
  const bad = k.evaluate(call(f, byte(k, 3)));
  assert.deepEqual([bad.claims[0].decided, bad.claims[0].refuted], [0, 1]);
  assert.deepEqual(bad.claims[0].reasons, ["a claim that is not true"]);
  // A call that evaluates no claim lists none.
  assert.deepEqual(k.evaluate(call(isZero, byte(k, 0))).claims, []);
});

test("a claim that waits is listed as waiting, and the advance that takes it up says how it came out", () => {
  const { k, isZero, call, kp } = setup();
  const [c, d] = [k.cell(), k.cell()];
  const [first, second] = [call(kp("claim"), call(isZero, c)), call(kp("claim"), call(isZero, d))];
  const r = k.evaluate(k.structure([[null, first], [null, second]]));
  assert.deepEqual(r.claims, [], "a structure does not need its entries: no claim was evaluated");
  const one = k.evaluate(first);
  const two = k.evaluate(second);
  assert.deepEqual([one.claims[0].decided, one.claims[0].waiting], [0, 1]);
  assert.equal(two.claims[0].claim, second);
  k.fill(c, byte(k, 0), { hold: true });
  const advanced = k.advance();
  const of = (claim: Value) => advanced.claims.find((x) => x.claim === claim);
  assert.deepEqual([of(first)?.decided, of(first)?.waiting], [1, 0], "taken up and decided: it waits no longer");
  assert.equal(of(second)?.waiting ?? 1, 1, "the other still waits");
  k.fill(d, byte(k, 7), { hold: true });
  const last = k.advance();
  assert.deepEqual([last.claims.find((x) => x.claim === second)?.refuted, last.claims.find((x) => x.claim === second)?.waiting], [1, 0]);
});

test("a claim's record tells the weaker outcomes apart and names the module that wrote the claim", () => {
  const { k, isZero, call, kp } = setup();
  const reason = (t: string) => k.bits(new TextEncoder().encode(t));
  const key = k.param("key");
  const cannotTell = call(kp("claim"), call(kp("undecided"), reason("no rule applies")));
  const assumed = call(kp("claim"), call(kp("assume"), call(isZero, byte(k, 3))));
  const m = k.module(k.composedFunction([key], call(kp("then"), cannotTell, assumed)), 1);
  const r = k.evaluate(call(m));
  assert.equal(r.claims.length, 2);
  const [u, a] = [r.claims.find((x) => x.undecided === 1), r.claims.find((x) => x.assumed === 1)];
  assert.deepEqual(u?.reasons, ["no rule applies"]);
  assert.ok(a?.restsOn.some((x) => x.kind === "assumption"), "an assumed claim names who assumed");
  assert.equal(u?.module, k.moduleOf(m), "the module whose code wrote the claim");
  assert.equal(a?.module, k.moduleOf(m));
});

// ---- Recursion as the loop ---------

test("ahead of what is done, a loop that carries state ends: a function being opened is not opened again", () => {
  const { k, add, call, kp } = setup();
  let accepted = 0;
  const pending: Value[] = [];
  const accept = k.primitiveFunction({ purity: "effectful", capability: "net", part: "accept", arity: 0, run: (_a, c) => (accepted++, pending.push(c.cell()), pending[pending.length - 1]) });
  const [serve, i] = [k.symbol("t.serve"), k.param("i")];
  // serve(i) = then(accept(), serve(i + 1)): the answer comes late, and each turn has a new i.
  const serveFn = k.composedFunction([i], call(kp("then"), call(accept), call(serve, call(add, i, byte(k, 1)))));
  const r = k.evaluate(within(k, [[serve, serveFn]], call(serve, byte(k, 0))), { steps: 2000 });
  assert.equal(r.ended, "complete", "it ends well inside its budget");
  assert.ok(r.steps < 50, `a few steps, not the budget: ${r.steps}`);
  assert.equal(accepted, 1, "one effect: the rest was ahead");
  // When the answer arrives the loop goes on by one turn, and waits again.
  k.fill(pending[0] as never, k.structure([]), { hold: true });
  const next = k.advance();
  assert.equal(next.ended, "complete");
  assert.equal(accepted, 2);
});

test("an argument that is one step of work on known values is evaluated at the call", () => {
  const { k, add, dec, isZero, call, kp } = setup();
  let ran = 0;
  const tick = k.primitiveFunction({ ...pure("tick", 20, 1, (a) => a), run: (a, c) => (ran++, c.bits(c.bitsOf(a[0]).bytes)) });
  const [a, n, acc, count] = [k.param("a"), k.param("n"), k.param("acc"), k.symbol("t.count")];
  // The function does not use its argument; the argument is evaluated all the same, once.
  const ignore = k.composedFunction([a], byte(k, 9));
  assert.equal(num(k, k.evaluate(call(ignore, call(tick, byte(k, 1)))).value), 9);
  assert.equal(ran, 1, "evaluated at the call");
  // Not where a value under it is not known yet, and not where it is a call of a composed function.
  k.evaluate(call(ignore, call(tick, k.cell())));
  k.evaluate(call(ignore, call(k.composedFunction([], call(tick, byte(k, 1))))));
  assert.equal(ran, 1, "neither was evaluated");
  // A refutation it comes to is held: the call goes through, and using the argument is what refutes.
  const fails = k.primitiveFunction({ ...pure("fails", 21, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  assert.equal(k.evaluate(call(ignore, call(fails, byte(k, 1)))).refuted, false);
  assert.equal(k.evaluate(call(k.composedFunction([a], a), call(fails, byte(k, 1)))).refuted, true);
  // A loop with a total: each turn's total is a value, so the last turn hands back bits with nothing put off.
  // count(n, acc) = if isZero(n) then acc else count(dec(n), tick(add(acc, 1)))
  ran = 0;
  const countFn = k.composedFunction([n, acc], call(kp("if"), call(isZero, n), acc, call(count, call(dec, n), call(add, acc, byte(k, 1)))));
  const r = k.evaluate(within(k, [[count, countFn]], call(count, byte(k, 250), byte(k, 0))));
  assert.equal(r.ended, "complete");
  assert.equal(num(k, r.value), 250);
});

test("also starts its first and then its second, and the second does not wait", () => {
  const { k, call, kp, said, say } = sayer();
  // Nothing late: the order written.
  assert.equal(num(k, k.evaluate(call(kp("also"), call(say, byte(k, 1)), call(say, byte(k, 2)))).value), 2);
  assert.deepEqual(said, [1, 2]);
  // The first waits on a late answer: the second is performed, and its value is given now.
  said.length = 0;
  const c = k.cell();
  const r = k.evaluate(call(kp("also"), call(say, c), call(say, byte(k, 4))));
  assert.deepEqual(said, [4]);
  assert.equal(k.kind(r.value), "bits", "the value is given, not held for the first");
  assert.equal(num(k, r.value), 4);
  assert.equal(k.waiting().length, 1, "the first goes on as work of the evaluation");
  k.fill(c, byte(k, 3), { hold: true });
  k.advance();
  assert.deepEqual(said, [4, 3], "the first is taken up when its answer arrives, once");
  assert.deepEqual(k.waiting(), []);
});

test("a function gives its value while work it started goes on, and a refutation in that work is reported", () => {
  const { k, add, call, kp, said, say } = sayer();
  const c = k.cell();
  // f() = also(say(c), 42): the caller goes on with 42.
  const f = k.composedFunction([], call(kp("also"), call(say, c), byte(k, 42)));
  assert.equal(num(k, k.evaluate(call(add, call(f), byte(k, 1))).value), 43);
  assert.deepEqual(said, []);
  k.fill(c, byte(k, 9), { hold: true });
  assert.deepEqual(k.advance().refuted, []);
  assert.deepEqual(said, [9]);
  // Work that comes to a refutation after the value was given: the advance reports it.
  const fails = k.primitiveFunction({ ...pure("fails", 61, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  const d = k.cell();
  const r = k.evaluate(call(kp("also"), call(fails, d), byte(k, 5)));
  assert.equal(r.refuted, false);
  assert.equal(num(k, r.value), 5);
  k.fill(d, byte(k, 0), { hold: true });
  assert.equal(k.advance().refuted.length, 1);
});

test("a claim holds what is written after it: no later effect until it is decided, and none if it is refuted", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const x = k.param("x");
  const run = (first: (c: Value) => Value) => {
    const c = k.cell();
    said.length = 0;
    const r = k.evaluate(call(kp("also"), first(c), call(say, byte(k, 2))));
    return { c, r };
  };
  // A claim written as the statement.
  const direct = run((c) => call(kp("claim"), call(isZero, c)));
  assert.deepEqual(said, [], "held while the claim waits");
  assert.equal(k.kind(direct.r.value), "expression", "and so is the value");
  k.fill(direct.c, byte(k, 0), { hold: true });
  k.advance();
  assert.deepEqual(said, [2], "decided: what follows goes on");
  // Refuted: what follows is not performed.
  const refuted = run((c) => call(kp("claim"), call(isZero, c)));
  k.fill(refuted.c, byte(k, 7), { hold: true });
  assert.equal(k.advance().refuted.length, 1);
  assert.deepEqual(said, []);
  // A claim inside a function the statement calls does not hold the caller's statements.
  // (Held, it would hold the line after `a <- f()`, which the forms say holds nothing. A statement
  // whose value is dropped is held by the claim the notation writes for it: see the tests of
  // failures below.)
  const check = k.composedFunction([x], call(kp("also"), call(kp("claim"), call(isZero, x)), byte(k, 1)));
  const nested = run((c) => call(check, c));
  assert.deepEqual(said, [2], "not held: the statement is a call, not a claim");
  k.fill(nested.c, byte(k, 0), { hold: true });
  k.advance();
  assert.deepEqual(said, [2]);
  // A claim already refuted, or a statement already refuted, stops the block at once.
  said.length = 0;
  assert.equal(k.evaluate(call(kp("also"), call(kp("claim"), call(isZero, byte(k, 3))), call(say, byte(k, 2)))).refuted, true);
  assert.deepEqual(said, []);
});

test("ahead of what is done, also starts nothing: each effect is performed once when it is reached", () => {
  const { k, call, kp, said, say } = sayer();
  const [c, d] = [k.cell(), k.cell()];
  // then(say(c), also(say(d), say(2))): the whole second part is ahead while say(c) waits.
  const r = k.evaluate(call(kp("then"), call(say, c), call(kp("also"), call(say, d), call(say, byte(k, 2)))));
  assert.deepEqual(said, []);
  k.fill(c, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2], "reached: the second statement does not wait for say(d)");
  assert.equal(num(k, k.current(r.value)), 2);
  k.fill(d, byte(k, 3), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2, 3], "and say(d) is performed once");
  // The same where the second's value is known ahead: the first is not started early.
  said.length = 0;
  const [e, f] = [k.cell(), k.cell()];
  k.evaluate(call(kp("then"), call(say, e), call(kp("also"), call(say, f), byte(k, 9))));
  k.fill(f, byte(k, 5), { hold: true });
  k.advance();
  assert.deepEqual(said, [], "say(f) is written after a `then` that still waits");
  k.fill(e, byte(k, 4), { hold: true });
  k.advance();
  assert.deepEqual(said, [4, 5]);
});

test("answers are acted on in the order they arrive, and what waits on another cell is left alone", () => {
  const { k, add, call, said, say } = sayer();
  const [c1, c2, c3] = [k.cell(), k.cell(), k.cell()];
  // Three evaluations, started in this order, each waiting on its own cell.
  k.evaluate(call(say, c1));
  k.evaluate(call(say, c2));
  // The third has three applications left to do, and no effect.
  const sum = k.evaluate(call(add, c3, call(add, c3, call(add, c3, byte(k, 1)))));
  // The second's answer arrives first.
  k.fill(c2, byte(k, 2), { hold: true });
  k.fill(c1, byte(k, 1), { hold: true });
  const both = k.advance();
  assert.deepEqual(said, [2, 1], "the order the answers arrived, not the order the evaluations were started");
  // The kernel counted each application when it began, and takes it up where it stopped.
  assert.equal(both.steps, 0, "the third evaluation waits on neither cell and is not walked again");
  assert.deepEqual(k.advance(), { ended: "complete", steps: 0, refuted: [], claims: [] }, "nothing new has arrived");
  k.fill(c3, byte(k, 5), { hold: true });
  assert.equal(k.advance().steps, 0);
  assert.equal(num(k, k.current(sum.value)), 16);
  assert.deepEqual(k.waiting(), []);
});

// `advance` takes no budget: a budget is an evaluation's, and the tests of
// budgets and slices below hold what a spent budget and a spent slice do.

test("an evaluation that comes to wait on a new cell is taken up when that cell is filled", () => {
  const { k, call, kp } = setup();
  const cells: Value[] = [];
  const late = k.primitiveFunction({ purity: "effectful", capability: "net", part: "read", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  // then(late(), then(late(), 9)): the second answer is asked for only when the first has come.
  const r = k.evaluate(call(kp("then"), call(late), call(kp("then"), call(late), byte(k, 9))));
  assert.equal(cells.length, 1);
  k.fill(cells[0] as never, byte(k, 1), { hold: true });
  k.advance();
  assert.equal(cells.length, 2, "now it waits on a cell that did not exist before");
  // An answer nothing waits on wakes nothing: the evaluation is known to wait on the new cell only.
  k.fill(k.cell(), byte(k, 0), { hold: true });
  assert.equal(k.advance().steps, 0);
  k.fill(cells[1] as never, byte(k, 2), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r.value)), 9);
});

// ---- A failure is plain data -------
//
// The kernel has nothing for a failure. These tests hold that the two functions
// Allegretto ships for one, and the claim a notation writes for a statement whose value is
// dropped, need no primitive beyond those the kernel has.

function failures() {
  const base = sayer();
  const { k, call, kp } = base;
  const sd = (name: string) => k.symbolData(name);
  const [T, F] = [truth(k, true), truth(k, false)];
  const [x, name, handler] = [k.param("x"), k.param("name"), k.param("handler")];
  const firstKey = call(kp("key"), x, byte(k, 0));
  // is_failure(x): a structure whose first entry is keyed `failure`.
  const isFailure = k.composedFunction(
    [x],
    call(kp("if"), call(kp("same"), call(kp("kind"), x), sd("structure")),
      call(kp("if"), call(kp("same"), call(kp("count"), x), call(kp("count"), k.structure([]))), F,
        call(kp("if"), call(kp("same"), call(kp("kind"), firstKey), sd("symbol")), call(kp("same"), firstKey, sd("failure")), F)),
      F),
  );
  // handle(x, name, handler): handler(x) where x is a failure of that name, and x otherwise.
  const handle = k.composedFunction(
    [x, name, handler],
    call(kp("if"), call(isFailure, x), call(kp("if"), call(kp("same"), call(kp("get"), x, sd("failure")), name), call(handler, x), x), x),
  );
  const failure = (what: string) => k.structure([[k.symbol("failure"), sd(what)], [k.symbol("code"), byte(k, 7)]]);
  // What a notation writes for a statement whose value is dropped: claim(!is_failure(a)).
  const dropped = (a: Value) => call(kp("claim"), call(kp("if"), call(isFailure, a), F, T));
  return { ...base, sd, isFailure, handle, failure, dropped };
}

test("a failure is plain data of one shape, told by a function written with the kernel's primitives", () => {
  const { k, call, sd, isFailure, failure } = failures();
  const is = (v: Value) => k.bitsOf(k.evaluate(call(isFailure, v)).value).bytes[0] === 1;
  assert.equal(is(failure("file_missing")), true);
  assert.equal(is(byte(k, 1)), false, "bits");
  assert.equal(is(sd("failure")), false, "the symbol alone");
  assert.equal(is(k.structure([])), false, "an empty structure");
  assert.equal(is(k.structure([[null, sd("failure")]])), false, "an entry with no key");
  assert.equal(is(k.structure([[k.symbol("code"), byte(k, 1)], [k.symbol("failure"), sd("late")]])), false, "the entry is not the first");
});

test("handle names the failure it handles, and lets any other through", () => {
  const { k, call, sd, isFailure, handle, failure } = failures();
  const x = k.param("x");
  const nine = k.composedFunction([x], byte(k, 9));
  assert.equal(num(k, k.evaluate(call(handle, failure("file_missing"), sd("file_missing"), nine)).value), 9);
  assert.equal(num(k, k.evaluate(call(handle, byte(k, 3), sd("file_missing"), nine)).value), 3, "what is no failure is itself");
  const other = call(handle, failure("no_permission"), sd("file_missing"), nine);
  assert.equal(k.bitsOf(k.evaluate(call(isFailure, other)).value).bytes[0], 1, "a failure of another name is still a failure");
});

test("a statement whose value is dropped holds what follows until its answer comes, and a failure refutes it", () => {
  const { k, call, kp, said, say, dropped, failure, isFailure } = failures();
  const cells: Value[] = [];
  const write = k.primitiveFunction({ purity: "effectful", capability: "files", part: "write", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  // write(); say(2), with the write's answer dropped.
  k.evaluate(call(kp("also"), dropped(call(write)), call(say, byte(k, 2))));
  assert.deepEqual(said, [], "held: nobody has looked at the write's answer yet");
  k.fill(cells[0] as never, k.structure([]), { hold: true });
  assert.deepEqual(k.advance().refuted, []);
  assert.deepEqual(said, [2], "the write succeeded");
  // The same, and the write fails.
  said.length = 0;
  k.evaluate(call(kp("also"), dropped(call(write)), call(say, byte(k, 2))));
  k.fill(cells[1] as never, failure("disk_full"), { hold: true });
  assert.equal(k.advance().refuted.length, 1, "a failure nothing handled");
  assert.deepEqual(said, [], "and nothing written after it happened");
  // r <- write(); say(2): the answer is bound, so nothing holds, and a failure is r's to handle.
  said.length = 0;
  const r = k.symbol("t.r");
  const bound = k.evaluate(within(k, [[r, call(write)]], call(kp("also"), r, call(kp("also"), call(say, byte(k, 2)), call(isFailure, r)))));
  assert.deepEqual(said, [2], "at once");
  k.fill(cells[2] as never, failure("disk_full"), { hold: true });
  assert.deepEqual(k.advance().refuted, [], "no refutation: the program reads the answer");
  assert.equal(k.bitsOf(k.current(bound.value)).bytes[0], 1);
});

test("a call whose value is dropped is held by its own claim, and one whose value is bound holds nothing, though a claim waits inside", () => {
  const { k, isZero, call, kp, said, say, dropped } = failures();
  const x = k.param("x");
  // check(x) = claim(isZero(x)); 1, as a block of two statements.
  const check = k.composedFunction([x], call(kp("also"), call(kp("claim"), call(isZero, x)), byte(k, 1)));
  // check(c); say(2), with check's value dropped: held until the claim inside is decided.
  const c1 = k.cell();
  k.evaluate(call(kp("also"), dropped(call(check, c1)), call(say, byte(k, 2))));
  assert.deepEqual(said, [], "held by the claim the notation writes for a dropped statement");
  k.fill(c1, byte(k, 0), { hold: true });
  k.advance();
  assert.deepEqual(said, [2]);
  // a <- check(c); say(4): bound, so nothing holds, as the forms say.
  said.length = 0;
  const [c2, a] = [k.cell(), k.symbol("t.a")];
  k.evaluate(within(k, [[a, call(check, c2)]], call(kp("also"), a, call(say, byte(k, 4)))));
  assert.deepEqual(said, [4], "at once");
});

// ---- What a refutation halts -------

test("after a refuted statement the rest is evaluated ahead: a further refutation is counted, and no effect happens", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const v = k.symbol("t.v");
  for (const order of ["then", "also"]) {
    said.length = 0;
    const [first, second] = [call(kp("claim"), call(isZero, byte(k, 3))), call(kp("claim"), call(isZero, byte(k, 4)))];
    // claim(isZero(3)); say(1); claim(isZero(4))
    const r = k.evaluate(call(kp(order), first, call(kp(order), call(say, byte(k, 1)), second)));
    assert.equal(r.refuted, true, order);
    assert.deepEqual(said, [], "nothing written after the refuted claim is performed");
    assert.deepEqual(r.claims.map((c) => [c.claim === first || c.claim === second, c.refuted]), [[true, 1], [true, 1]], "both refutations are reported");
  }
  // A claim that only receives the first refutation is not counted as a second one.
  const made = call(kp("claim"), call(isZero, byte(k, 3)));
  const rests = call(kp("claim"), call(isZero, v));
  const one = k.evaluate(within(k, [[v, made]], call(kp("then"), v, rests)));
  assert.equal(one.refuted, true);
  assert.deepEqual(one.claims.map((c) => c.refuted), [1], "one refutation, one record");
});

// Looking ahead, a call of a function being opened stays a call, so a value that rests on one is not known.
// It is worked out once all the same, and not again for each that reads it.
test("looking ahead, a value that rests on a call left a call is not worked out again by each that reads it", () => {
  const looked = (cell: boolean, n: number) => {
    const { k, add, isZero, call, kp } = setup();
    const [f, x] = [k.symbol("t.f"), k.param("x")];
    const names = Array.from({ length: n + 1 }, (_, i) => k.symbol(`t.x${i}`));
    // f(x) = x + 1; x0 = f(0); x1 = x0 + x0; and so on. Then a claim that is refuted or waits, and f of the last.
    const sums = names.map((name, i): [Value, Value] => [name, i === 0 ? call(f, byte(k, 0)) : call(add, names[i - 1], names[i - 1])]);
    const claim = call(kp("claim"), call(isZero, cell ? k.cell() : byte(k, 1)));
    return k.evaluate(within(k, [[f, k.composedFunction([x], call(add, x, byte(k, 1)))], ...sums], call(kp("then"), claim, call(f, names[n]))), { steps: 5000 });
  };
  for (const cell of [false, true]) {
    const [short, long] = [looked(cell, 10), looked(cell, 20)];
    assert.equal(long.refuted, !cell);
    assert.equal("cutShort" in long, false);
    assert.equal(long.ended, "complete");
    assert.ok(long.steps <= 2 * short.steps, `${long.steps} steps for twenty sums, and ${short.steps} for ten`);
  }
});

// A refutation outranks a limit: looking ahead may use every step
// that is left, the refutation stands all the same, and the result says it was cut short.
test("a refutation outranks a limit: the steps may run out while looking for more, and the refutation stands", () => {
  const { k, add, isZero, call, kp } = setup();
  // After the refuted claim, a sum of a hundred additions: more than all the steps that are left.
  let sum: Value = byte(k, 0);
  for (let i = 0; i < 100; i++) sum = call(add, sum, byte(k, 1));
  const r = k.evaluate(call(kp("then"), call(kp("claim"), call(isZero, byte(k, 3))), sum), { steps: 80 });
  assert.equal(r.ended, "complete", "the refutation is the answer, not the limit");
  assert.equal(r.refuted, true);
  assert.equal(r.cutShort, true, "and the result says looking for more was cut short");
  assert.equal(r.steps, 80, "every step that was left went into looking");
  // With steps to spare nothing is cut short, and the field is absent.
  const whole = k.evaluate(call(kp("then"), call(kp("claim"), call(isZero, byte(k, 3))), sum), { steps: 1000 });
  assert.equal(whole.refuted, true);
  assert.equal("cutShort" in whole, false);
  // Inside an attempt the same holds: the attempt answers that it was refuted, not that it reached its limit.
  const tried = k.evaluate(call(kp("attempt"), call(kp("then"), call(kp("claim"), call(isZero, byte(k, 3))), sum), k.bits(Uint8Array.of(0, 0, 0, 50))));
  const [first] = k.entriesOf(tried.value);
  assert.equal(k.symbolName(first[1]), "refuted");
});

test("a call of advance that meets a refutation performs no further effect, and a later call goes on", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const [c1, c2, c3] = [k.cell(), k.cell(), k.cell()];
  k.evaluate(call(say, c1));
  k.evaluate(call(kp("claim"), call(isZero, c2)));
  k.evaluate(call(say, c3));
  // The answers arrive in this order: an effect, then what refutes, then another effect.
  k.fill(c1, byte(k, 1), { hold: true });
  k.fill(c2, byte(k, 7), { hold: true });
  k.fill(c3, byte(k, 3), { hold: true });
  const first = k.advance();
  assert.equal(first.refuted.length, 1);
  assert.deepEqual(said, [1], "what arrived before the refutation was done; what arrived after it is held");
  // The launcher may end the phase here. If it calls again, what was held is done.
  const second = k.advance();
  assert.deepEqual(second.refuted, []);
  assert.deepEqual(said, [1, 3]);
  assert.deepEqual(k.waiting(), []);
});

// ---- Assumptions named and withdrawn; a sequence that waits for all ----

test("what rests on an assumption names that assumption, and two of one module are told apart", () => {
  const { k, isZero, call, kp } = setup();
  const [a1, a2] = [call(kp("assume"), call(isZero, byte(k, 0))), call(kp("assume"), call(isZero, byte(k, 3)))];
  const [onFirst, onBoth] = [call(kp("claim"), a1), call(kp("claim"), call(kp("then"), a1, a2))];
  const r = k.evaluate(k.structure([[null, onFirst], [null, onBoth]]));
  const [first, both] = k.entriesOf(r.value).map(([, v]) => k.evaluate(v));
  const at = (x: ReturnType<Kernel["evaluate"]>) => k.restsOn(x.value).filter((rest) => rest.kind === "assumption").map((rest) => (rest as { at?: Value }).at);
  assert.deepEqual(at(first), [a1]);
  assert.deepEqual(at(both), [a1, a2], "each assumption is named, though one module made both");
  // The list of claims says the same, so a tool can list what rests on one assumption.
  const resting = both.claims.find((c) => c.claim === onBoth);
  assert.equal(resting?.assumed, 1);
  assert.equal(resting?.restsOn.filter((rest) => rest.kind === "assumption").length, 2);
});

test("a withdrawn assumption is not taken on trust: it is evaluated as a claim", () => {
  const { k, isZero, call, kp } = setup();
  const [holds, fails] = [call(kp("assume"), call(isZero, byte(k, 0))), call(kp("assume"), call(isZero, byte(k, 3)))];
  assert.equal(k.outcomeOf(k.evaluate(fails).value), "assumed", "taken on trust, though it is false");
  k.withdraw(holds);
  k.withdraw(fails);
  const checked = k.evaluate(holds);
  assert.equal(k.outcomeOf(checked.value), "decided", "checked, and it holds");
  assert.deepEqual(k.restsOn(checked.value).filter((rest) => rest.kind === "assumption"), []);
  const wrong = k.evaluate(fails);
  assert.equal(wrong.refuted, true, "checked, and it does not hold");
  assert.equal(wrong.claims[0].claim, fails, "it is listed among the claims, as written");
  // An assumption that was not withdrawn is still an assumption.
  assert.equal(k.outcomeOf(k.evaluate(call(kp("assume"), call(isZero, byte(k, 3)))).value), "assumed");
  // By module: every assumption its code makes.
  const key = k.param("key");
  const m = k.module(k.composedFunction([key], call(kp("assume"), call(isZero, byte(k, 3)))), 1);
  assert.equal(k.outcomeOf(k.evaluate(call(m)).value), "assumed");
  k.withdraw(k.moduleOf(m) as string);
  const other = k.module(k.composedFunction([key], call(kp("assume"), call(isZero, byte(k, 4)))), 1);
  k.withdraw(k.moduleOf(other) as string);
  assert.equal(k.evaluate(call(other)).refuted, true);
  assert.throws(() => k.withdraw(call(kp("claim"), byte(k, 1))), /assume primitive/);
  assert.throws(() => k.withdraw("M"), /identity/);
});

test("then waits for everything its first started, and also does not", () => {
  const { k, add, call, kp, said, say } = sayer();
  // leaves(c) = also(say(c), 42): it gives 42 and leaves say(c) going.
  const c = k.param("c");
  const leaves = k.composedFunction([c], call(kp("also"), call(say, c), byte(k, 42)));
  // then(leaves(c1), say(2)): the 2 is said only when what leaves() started is over.
  const c1 = k.cell();
  const r = k.evaluate(call(kp("then"), call(leaves, c1), call(say, byte(k, 2))));
  assert.deepEqual(said, [], "the first has given its value, and is not over");
  assert.equal(k.kind(r.value), "expression");
  k.fill(c1, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2]);
  assert.equal(num(k, k.current(r.value)), 2);
  assert.deepEqual(k.waiting(), []);
  // also(leaves(c2), say(4)): the caller did not ask to wait.
  said.length = 0;
  const c2 = k.cell();
  k.evaluate(call(kp("also"), call(leaves, c2), call(say, byte(k, 4))));
  assert.deepEqual(said, [4]);
  k.fill(c2, byte(k, 3), { hold: true });
  k.advance();
  assert.deepEqual(said, [4, 3]);
  // A value computed from the first is still only the first's value: the wait is the then's.
  said.length = 0;
  const c3 = k.cell();
  assert.equal(num(k, k.evaluate(call(add, call(leaves, c3), byte(k, 1))).value), 43);
  k.fill(c3, byte(k, 0), { hold: true });
  k.advance();
});

test("a refutation in what a then's first started refutes the then, and the second is not done", () => {
  const { k, call, kp, said, say } = sayer();
  const fails = k.primitiveFunction({ ...pure("fails", 62, 1, (x) => x), run: () => { throw new Refusal("no"); } });
  const c = k.param("c");
  const leaves = k.composedFunction([c], call(kp("also"), call(fails, c), byte(k, 42)));
  const c1 = k.cell();
  const r = k.evaluate(call(kp("then"), call(leaves, c1), call(say, byte(k, 2))));
  assert.equal(r.refuted, false);
  k.fill(c1, byte(k, 0), { hold: true });
  const advanced = k.advance();
  assert.equal(advanced.refuted.length, 1, "one refutation, reported once");
  assert.deepEqual(said, [], "the second was not done");
  assert.equal(k.outcomeOf(k.current(r.value)), "refuted");
});

test("a then inside a then: each waits for what its own first started", () => {
  const { k, call, kp, said, say } = sayer();
  const c = k.param("c");
  const leaves = k.composedFunction([c], call(kp("also"), call(say, c), byte(k, 42)));
  const [c1, c2] = [k.cell(), k.cell()];
  // then(then(leaves(c1), leaves(c2)), say(9))
  k.evaluate(call(kp("then"), call(kp("then"), call(leaves, c1), call(leaves, c2)), call(say, byte(k, 9))));
  k.fill(c1, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [1], "the inner then goes on to its second, which leaves say(c2) going; the outer still waits");
  k.fill(c2, byte(k, 2), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2, 9]);
});

test("an attempt's answer is handled as any failure is: is_failure and handle work on it", () => {
  const { k, isZero, call, kp, sd, isFailure, handle } = failures();
  const x = k.param("x");
  const refutedOne = call(kp("attempt"), call(kp("claim"), call(isZero, byte(k, 5))), steps(k, 100));
  assert.equal(k.bitsOf(k.evaluate(call(isFailure, refutedOne)).value).bytes[0], 1);
  const nine = k.composedFunction([x], byte(k, 9));
  assert.equal(num(k, k.evaluate(call(handle, refutedOne, sd("refuted"), nine)).value), 9);
  assert.equal(num(k, k.evaluate(call(handle, call(kp("attempt"), byte(k, 3), steps(k, 100)), sd("refuted"), nine)).value), 3, "a value is itself");
});

// ---- A value that needs itself ---

test("a binding that needs its own value is refuted, and a function or a structure that mentions itself is not", () => {
  const { k, add, mul, dec, isZero, call, kp } = setup();
  const [n, m, xs, fact] = [k.symbol("t.n"), k.symbol("t.m"), k.symbol("t.xs"), k.symbol("t.fact")];
  const p = k.param("p");
  // n = n + 1: it does not run until the steps or the host's stack run out.
  const self = k.evaluate(within(k, [[n, call(add, n, byte(k, 1))]], n), { steps: 1000 });
  assert.equal(self.ended, "complete", "it ends, and not at a limit");
  assert.equal(self.refuted, true);
  assert.match(k.reasonOf(self.value) ?? "", /needs itself/);
  assert.ok(self.steps < 20);
  // Through another binding: n = m + 1, m = n.
  const round = k.evaluate(within(k, [[n, call(add, m, byte(k, 1))], [m, call(add, n, byte(k, 0))]], n), { steps: 1000 });
  assert.equal(round.refuted, true);
  // A function that calls itself needs no value of its own to be made.
  const factFn = k.composedFunction([p], call(kp("if"), call(isZero, p), byte(k, 1), call(mul, p, call(fact, call(dec, p)))));
  assert.equal(num(k, k.evaluate(within(k, [[fact, factFn]], call(fact, byte(k, 5)))).value), 120);
  // A structure whose entry mentions the structure: an entry is evaluated when read, so the structure is made first.
  const looped = k.evaluate(within(k, [[xs, k.structure([[null, byte(k, 1)], [null, xs]])]], call(kp("count"), xs)));
  assert.equal(looped.refuted, false);
  assert.equal(k.bitsOf(looped.value).bytes[7], 2);
});

// ---- A stream is a value ----------------------------------
//
// Nothing in the kernel is for streams. These tests hold that a structure whose entries
// are evaluated when read is one: {item, rest}, where reading the rest reads the source.

function streams() {
  const base = sayer();
  const { k, isZero, call, kp } = base;
  const cells: Value[] = [];
  // The host's operation: the next item, as a late answer. 0 stands for the end.
  const read = k.primitiveFunction({ purity: "effectful", capability: "source", part: "read", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  const [lines, r, each, s] = [k.symbol("t.lines"), k.symbol("t.r"), k.symbol("t.each"), k.param("s")];
  const sd = (name: string) => k.symbolData(name);
  // lines() = r <- read(); if r == 0 then [] else {item: r, rest: lines()}
  const linesFn = k.composedFunction(
    [],
    within(k, [[r, call(read)]], call(kp("if"), call(isZero, r), k.structure([]), k.structure([[k.symbol("item"), r], [k.symbol("rest"), call(lines)]]))),
  );
  const isEnd = (x: Value) => call(kp("same"), call(kp("count"), x), call(kp("count"), k.structure([])));
  // each(s) = if s is the end then [] else then(say(s.item), each(s.rest))
  const eachFn = k.composedFunction(
    [s],
    call(kp("if"), isEnd(s), k.structure([]), call(kp("then"), call(base.say, call(kp("get"), s, sd("item"))), call(each, call(kp("get"), s, sd("rest"))))),
  );
  const program = (body: Value) => within(k, [[lines, linesFn], [each, eachFn]], body);
  const answer = (n: number) => {
    const next = cells.findIndex((c) => !k.filled(c as never));
    k.fill(cells[next] as never, byte(k, n), { hold: true });
    return k.advance();
  };
  return { ...base, cells, lines, each, sd, program, answer, isEnd };
}

test("a stream backed by late answers is read one item at a time, in order, by need", () => {
  const { k, call, said, cells, lines, each, program, answer } = streams();
  k.evaluate(program(call(each, call(lines))));
  assert.equal(cells.length, 1, "one read is in flight");
  assert.deepEqual(said, []);
  answer(7);
  assert.deepEqual(said, [7]);
  assert.equal(cells.length, 2, "the next read was asked for only when the rest was read");
  answer(8);
  answer(0);
  assert.deepEqual(said, [7, 8]);
  assert.equal(cells.length, 3, "the end was read, and nothing after it");
  assert.deepEqual(k.waiting(), []);
});

test("a stream is a value: read twice it gives the same items, and the source is read once", () => {
  const { k, add, call, kp, cells, lines, sd, program, answer } = streams();
  const st = k.symbol("t.st");
  const second = () => call(kp("get"), call(kp("get"), st, sd("rest")), sd("item"));
  // st = lines(); st.rest.item + st.rest.item
  const r = k.evaluate(program(within(k, [[st, call(lines)]], call(add, second(), second()))));
  answer(5);
  answer(6);
  assert.equal(num(k, k.current(r.value)), 12, "the second item, twice");
  assert.equal(cells.length, 2, "two reads for two cells of the stream, though the second was read twice");
});

test("every entry of a list is started at once, and a then around them waits for all", () => {
  const { k, call, kp, said, say } = sayer();
  const cells: Value[] = [];
  const fetch = k.primitiveFunction({ purity: "effectful", capability: "net", part: "get", arity: 0, run: (_a, c) => (cells.push(c.cell()), cells[cells.length - 1]) });
  const xs = k.symbol("t.xs");
  const at = (i: number) => call(kp("get"), xs, byte(k, i));
  // xs = [fetch(), fetch()]; then(also(xs[0], xs[1]), say(xs[0] + xs[1]))
  const sum = call(k.primitiveFunction(pure("sum", 71, 2, (a, b) => a + b)), at(0), at(1));
  k.evaluate(within(k, [[xs, k.structure([[null, call(fetch)], [null, call(fetch)]])]], call(kp("then"), call(kp("also"), at(0), at(1)), call(say, sum))));
  assert.equal(cells.length, 2, "both requests are in flight before either has answered");
  k.fill(cells[1] as never, byte(k, 2), { hold: true });
  k.advance();
  assert.deepEqual(said, [], "one answer is not all of them");
  k.fill(cells[0] as never, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [3]);
  assert.equal(cells.length, 2, "each entry was evaluated once");
});

test("a recursion is as deep as its budget and memory allow: twenty thousand calls, each inside the one before", () => {
  const { k, call, kp, n32, value, less, more, none } = counting();
  const [down, n] = [k.symbol("t.down"), k.param("n")];
  // down(n) = if n == 0 then 0 else 1 + down(n - 1): no call is the value of the body.
  const downFn = k.composedFunction([n], call(kp("if"), call(none, n), n32(0), call(more, call(down, call(less, n)))));
  const r = k.evaluate(within(k, [[down, downFn]], call(down, n32(20_000))));
  assert.equal(r.ended, "complete");
  assert.equal(value(r.value), 20_000);
});

test("a loop written as a recursion goes round as often as asked: a hundred thousand turns", () => {
  const { k, call, kp, n32, value, less, more, none } = counting();
  const [loop, n, acc] = [k.symbol("t.loop"), k.param("n"), k.param("acc")];
  // loop(n, acc) = if n == 0 then acc else loop(n - 1, acc + 1): the call is the value of the body.
  const loopFn = k.composedFunction([n, acc], call(kp("if"), call(none, n), acc, call(loop, call(less, n), call(more, acc))));
  const r = k.evaluate(within(k, [[loop, loopFn]], call(loop, n32(100_000), n32(0))));
  assert.equal(r.ended, "complete");
  assert.equal(value(r.value), 100_000);
  assert.equal(r.steps, 100_000 * 5 + 4, "five steps a turn");
});
