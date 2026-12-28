// Tests of the kernel through its interface: what a host that listens
// is told, a pause at a thing told, and an expression evaluated in the
// scope of a pause.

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
import { byte, listening, num, place, setup, steps, within } from "./kernel-testing.js";

test("a host that listens is told each branch taken, call opened, claim decided and effect performed, with its place", () => {
  const { k, isZero, kp, call, told, say } = listening();
  const x = k.param("x");
  const line = (n: number) => place("m.alg", n, 1, 10);
  // f(x) = if isZero(x) then say(1) else claim(isZero(x))      -- lines 2 to 4; the call at line 9
  const f = k.composedFunction([x], k.expression(kp("if"), [call(isZero, x), k.expression(say, [byte(k, 1)], line(3)), k.expression(kp("claim"), [call(isZero, x)], line(4))], line(2)), line(1));
  k.evaluate(k.expression(f, [byte(k, 0)], line(9)));
  assert.deepEqual(told, ["call@9", "branch@2 then", "effect@3 output.write"]);
  told.length = 0;
  k.evaluate(k.expression(f, [byte(k, 5)], line(9)));
  assert.deepEqual(told, ["call@9", "branch@2 else", "claim@4 refuted"]);
  // With no host listening nothing is told, and the program runs the same.
  told.length = 0;
  k.observe(undefined);
  assert.equal(k.evaluate(k.expression(f, [byte(k, 5)], line(9))).refuted, true);
  assert.deepEqual(told, []);
  assert.throws(() => k.observe(1 as never), /observer/);
});

test("the host is told which branches a specialization reached: both under an unknown condition, one under a known one", () => {
  const { k, isZero, kp, call, told, say } = listening();
  const x = k.param("x");
  const line = (n: number) => place("m.alg", n, 1, 10);
  // g(x) = if isZero(x) then say(1) else (if isZero(0) then 2 else say(3))
  const inner = k.expression(kp("if"), [call(isZero, byte(k, 0)), byte(k, 2), k.expression(say, [byte(k, 3)], line(6))], line(5));
  const g = k.composedFunction([x], k.expression(kp("if"), [call(isZero, x), k.expression(say, [byte(k, 1)], line(3)), inner], line(2)), line(1));
  k.evaluate(call(kp("specialize"), g, steps(k, 1_000)));
  // The outer condition is unknown, so both its branches are reached. The inner one is
  // known, so its else branch, at line 6, is never reached: nothing is told of it.
  assert.deepEqual(told, ["branch@2 both ahead", "branch@5 then ahead"]);
  // Ordinary evaluation with the condition unknown reaches neither branch.
  told.length = 0;
  k.evaluate(k.expression(g, [k.param("unknown")], line(9)));
  assert.deepEqual(told, ["call@9", "branch@2 neither"]);
});

test("the host is told what the specializer did: a specialization begun and ended, what a branch learnt, and where a call under an unknown condition went", () => {
  const { k, isZero, kp, call, did } = listening();
  const [x, y] = [k.param("x"), k.param("y")];
  const line = (n: number) => place("m.alg", n, 1, 10);
  // down(x, y) = if isZero(x) then y else down(y, x): the call is met under a condition not decided. What the branch
  // learnt is of `x`, which the call hands over second, and the body asks of its first: nothing applies.
  const self: { f?: ReturnType<typeof k.composedFunction> } = {};
  const name = k.symbol("down");
  const body = k.expression(kp("if"), [call(isZero, x), y, k.expression(name, [y, x], line(3))], line(2));
  const block = k.expression(kp("block"), [k.structure([[name, k.composedFunction([x, y], body, line(1))]]), name]);
  self.f = k.current(k.evaluate(block).value) as never;
  did.length = 0;
  const made = k.evaluate(call(kp("specialize"), self.f as never, steps(k, 1_000)));
  assert.equal(k.kind(k.current(made.value)), "composed-function");
  // What is held is loose: the specialization
  // is told from its beginning to its end, with what the branch learnt, the call met, and where it went.
  assert.equal(did[0], "begun");
  assert.equal(did[did.length - 1], "ended made");
  for (const told of ["learnt true 1", "learnt false 1", "met 1 none,none"]) assert.ok(did.includes(told), `${told} is not among: ${did.join(" | ")}`);
  assert.ok(did.some((d) => d.startsWith("sent ")), did.join(" | "));
  // With no host listening nothing is told, and the specialization spends the same steps.
  k.observe(undefined);
  did.length = 0;
  const again = k.evaluate(call(kp("specialize"), self.f as never, steps(k, 1_000)));
  assert.deepEqual(did, []);
  assert.equal(again.steps, made.steps);
});

test("the host is told of a claim that waits and of its outcome when the answer comes, and of what is looked at ahead", () => {
  const { k, isZero, kp, call, told, say } = listening();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const c = k.cell();
  // then(claim(isZero(c)), say(7)): the claim waits, and the effect it holds back is looked at ahead.
  k.evaluate(k.expression(kp("then"), [k.expression(kp("claim"), [call(isZero, c)], line(1)), k.expression(say, [byte(k, 7)], line(2))], line(1)));
  assert.equal(told.filter((t) => t.startsWith("claim@1 waiting")).length >= 1, true, "the claim is told as waiting");
  assert.ok(!told.some((t) => t.startsWith("effect")), "nothing is performed ahead, so no effect is told");
  told.length = 0;
  k.fill(c, byte(k, 0));
  assert.deepEqual(told, ["claim@1 decided", "effect@2 output.write"]);
});

// ---- More told to a host that listens ------------------------------------------
//
// The steps spent on every kind, what a call was
// handed, the end of a call, and a binding evaluated.

test("a host that listens is told what a call was handed, each call's end with its value, and each binding evaluated; the run takes the same steps", () => {
  const line = (n: number) => place("m.alg", n, 1, 10);
  // down(x) = if isZero(x) then base else down(dec(x))     -- the call of itself at line 3
  // base = add(40, 2); unread = add(1, 1)                   -- nothing reads `unread`
  // down(200)                                               -- the call at line 9
  const program = (s: ReturnType<typeof setup>) => {
    const { k, add, dec, isZero, call, kp } = s;
    const [down, base, unread] = ["t.down", "t.base", "t.unread"].map((x) => k.symbol(x));
    const x = k.param("x");
    const downFn = k.composedFunction([x], call(kp("if"), call(isZero, x), base, k.expression(down, [call(dec, x)], line(3))), line(1));
    return within(k, [[down, downFn], [base, call(add, byte(k, 40), byte(k, 2))], [unread, call(add, byte(k, 1), byte(k, 1))]], k.expression(down, [byte(k, 200)], line(9)));
  };
  // With no host listening.
  const quiet = setup();
  const plain = quiet.k.evaluate(program(quiet));
  assert.equal(num(quiet.k, plain.value), 42);
  // With one.
  const heard = setup();
  const { k } = heard;
  const open: number[] = [];
  const ends: { line: number; value: Value }[] = [];
  const handed: { line: number; given: readonly Value[] }[] = [];
  const bound: { name: string; value: Value }[] = [];
  const steps: number[] = [];
  let nested = true;
  k.observe((seen) => {
    steps.push(seen.steps);
    const at = seen.at?.start.line ?? -1;
    if (seen.kind === "call") {
      open.push(at);
      handed.push({ line: at, given: seen.arguments });
    } else if (seen.kind === "result") {
      // The call ended is the one opened last and not ended.
      if (open.pop() !== at) nested = false;
      ends.push({ line: at, value: seen.value });
    } else if (seen.kind === "bound") bound.push({ name: seen.name, value: seen.value });
  });
  const told = k.evaluate(program(heard));
  k.observe(undefined);
  // The same answer in the same steps.
  assert.equal(num(k, told.value), 42);
  assert.equal(told.steps, plain.steps, "a run takes the same steps with a host listening as without");
  // What each call was handed: the first 200, as written; the others an expression not evaluated when the call was opened.
  assert.equal(handed.length, 201);
  assert.deepEqual(handed.map((h) => h.given.length), handed.map(() => 1));
  assert.equal(handed[0].line, 9);
  assert.equal(num(k, k.evaluate(handed[0].given[0]).value), 200);
  assert.equal(num(k, k.evaluate(handed[1].given[0]).value), 199);
  assert.equal(num(k, k.evaluate(handed[200].given[0]).value), 0);
  // Each call's end, the innermost first, each with the value: 200 of the call at line 3, then the call at line 9.
  assert.ok(nested, "an end was told of a call that was not the one opened last");
  assert.deepEqual(open, [], "a call was opened and its end not told");
  assert.equal(ends.length, 201);
  assert.deepEqual(ends.map((e) => e.line), [...Array.from({ length: 200 }, () => 3), 9]);
  assert.deepEqual(ends.map((e) => num(k, e.value)), ends.map(() => 42));
  // Each binding that is read, once; the one nothing reads, never.
  assert.deepEqual(bound.map((b) => b.name).sort(), ["t.base", "t.down"]);
  assert.equal(num(k, bound.find((b) => b.name === "t.base")!.value), 42);
  assert.equal(k.kind(bound.find((b) => b.name === "t.down")!.value), "composed-function");
  // The steps spent never fall, and the last told is within the run's.
  assert.ok(steps.every((n, i) => i === 0 || n >= steps[i - 1]), "the steps told fell from one thing to the next");
  assert.ok(steps[steps.length - 1] <= told.steps);
});

// ---- A pause at a thing told, and what is open at it ---------------------------
//
// The observer may answer "pause", and
// `open` gives the calls open at a pause and inside a call of the observer.

/**
 * count(x, acc) = { step = add(acc, 1); if isZero(x) then acc else count(dec(x), step) }   -- the call of itself at line 3
 * count(5, 0)                                                                              -- the call at line 9
 */
const countingUp = (s: ReturnType<typeof setup>) => {
  const { k, add, dec, isZero, call, kp } = s;
  const line = (n: number) => place("m.alg", n, 1, 10);
  const [count, step] = ["t.count", "t.step"].map((x) => k.symbol(x));
  const [x, acc] = [k.param("x"), k.param("acc")];
  const body = within(k, [[step, call(add, acc, byte(k, 1))]], call(kp("if"), call(isZero, x), acc, k.expression(count, [call(dec, x), step], line(3))));
  return within(k, [[count, k.composedFunction([x, acc], body, line(1))]], k.expression(count, [byte(k, 5), byte(k, 0)], line(9)));
};

test("an evaluation made while another is paused is its own: the paused one stays open, and advanced it ends as a plain run does", () => {
  const quiet = setup();
  const plain = quiet.k.evaluate(countingUp(quiet));
  const heard = setup();
  const { k, add, call } = heard;
  let calls = 0;
  k.observe((seen) => (seen.kind === "call" && ++calls === 3 ? "pause" : undefined));
  const first = k.evaluate(countingUp(heard));
  assert.equal(first.ended, "paused");
  k.observe(undefined);
  const open = k.open().calls.map((c) => c.at?.start.line);
  // A host reads a text at a pause by evaluating the reader: an evaluation of its own, to its end.
  const p = k.param("p");
  const other = k.evaluate(call(k.composedFunction([p], call(add, p, byte(k, 2))), byte(k, 40)));
  assert.equal(other.ended, "complete");
  assert.equal(num(k, other.value), 42);
  // The paused evaluation is as it was: the same calls open, and its end is a plain run's, in a plain run's steps.
  assert.deepEqual(k.open().calls.map((c) => c.at?.start.line), open);
  const rest = k.advance();
  assert.equal(rest.ended, "complete");
  assert.equal(num(k, k.current(first.value)), 5);
  assert.equal(first.steps + rest.steps, plain.steps);
});

test("an observer that answers pause stops the run as a slice does; advanced to its end, the run gives the same value in the same steps", () => {
  const quiet = setup();
  const plain = quiet.k.evaluate(countingUp(quiet));
  assert.equal(num(quiet.k, plain.value), 5);
  const heard = setup();
  const { k } = heard;
  let calls = 0;
  let told = 0;
  let after = 0;
  // The pause is asked at the third call told: count(5, 0), count(4, 1), count(3, 2).
  k.observe((seen) => {
    told++;
    if (calls >= 3) after++;
    if (seen.kind === "call" && ++calls === 3) return "pause";
  });
  const first = k.evaluate(countingUp(heard));
  assert.equal(first.ended, "paused");
  assert.equal(first.toldSince, after, "the result says how many things were told after the one that asked");
  assert.equal(first.toldSince, 0, "in a plain run the pause is before the next step");
  const toldAtPause = told;
  // What is open at the pause: the three calls, the innermost first, each with what it was handed and its names.
  const open = k.open();
  assert.equal(told, toldAtPause, "reading what is open tells nothing");
  assert.deepEqual(open.calls.map((c) => c.at?.start.line), [3, 3, 9]);
  assert.deepEqual(open.calls.map((c) => c.names.map((n) => n.name)), [["x", "acc"], ["x", "acc", "t.step"], ["x", "acc", "t.step"]]);
  assert.deepEqual(open.calls.map((c) => c.given.length), [2, 2, 2]);
  // With `all`, the names of the scopes around each call are given too: here the block that binds `count`.
  assert.deepEqual(k.open({ all: true }).calls.map((c) => c.names.map((n) => n.name).includes("t.count")), [true, true, true]);
  assert.equal(open.calls.some((c) => c.names.some((n) => n.name === "t.count")), false);
  assert.equal(open.calls.every((c) => k.kind(c.function) === "composed-function"), true);
  // The part about to be evaluated is the call told last.
  assert.equal(open.at?.start.line, 3);
  // Advanced to its end: the same value, and the steps of the two calls are the steps of a plain run.
  const rest = k.advance();
  assert.equal(rest.ended, "complete");
  assert.equal(rest.toldSince, undefined);
  assert.equal(num(k, k.current(first.value)), 5);
  assert.equal(first.steps + rest.steps, plain.steps, "a run paused and advanced takes the steps of a plain run");
  // Nothing is paused now, so nothing is open.
  assert.deepEqual(k.open(), { calls: [] });
  k.observe(undefined);
  // The values the names had at the pause, each given as it stood: one not evaluated then is an expression, evaluated
  // here once the run is over, so that reading it changed nothing of the run.
  const valueOf = (c: (typeof open.calls)[number], name: string) => num(k, k.evaluate(c.names.find((n) => n.name === name)!.value).value);
  assert.deepEqual(open.calls.map((c) => [valueOf(c, "x"), valueOf(c, "acc")]), [[3, 2], [4, 1], [5, 0]]);
});

test("inside a call of the observer, open gives the calls open at that thing told", () => {
  const heard = setup();
  const { k } = heard;
  const seenOpen: (number | undefined)[][] = [];
  const names: string[][] = [];
  k.observe((seen) => {
    if (seen.kind !== "branch") return;
    const open = k.open();
    seenOpen.push(open.calls.map((c) => c.at?.start.line));
    names.push(open.calls[0]?.names.map((n) => n.name) ?? []);
    assert.equal(open.part, undefined, "the part is given at a pause only: the observer was told it");
  });
  const r = k.evaluate(countingUp(heard));
  k.observe(undefined);
  assert.equal(num(k, r.value), 5);
  // Each turn's conditional is decided with one call more open: the call at line 9, then one of line 3 for each turn.
  assert.deepEqual(seenOpen, [0, 1, 2, 3, 4, 5].map((n) => [...Array.from({ length: n }, () => 3), 9]));
  // The innermost call's names are its parameters and the name its body's block binds.
  assert.deepEqual(names, names.map(() => ["x", "acc", "t.step"]));
});

test("a pause asked inside a specialization takes effect when the specialization is over", () => {
  const program = (s: ReturnType<typeof setup>) => {
    const { k, isZero, dec, call, kp } = s;
    const line = (n: number) => place("m.alg", n, 1, 10);
    const [down, made] = ["t.down", "t.made"].map((x) => k.symbol(x));
    const x = k.param("x");
    // down(x) = if isZero(x) then x else down(dec(x)); made = specialize(down, 1000); then(made, down(3))
    const downFn = k.composedFunction([x], call(kp("if"), call(isZero, x), x, k.expression(down, [call(dec, x)], line(3))), line(1));
    return within(k, [[down, downFn], [made, call(kp("specialize"), down, steps(k, 1_000))]], call(kp("then"), made, k.expression(down, [byte(k, 3)], line(9))));
  };
  const quiet = setup();
  const plain = quiet.k.evaluate(program(quiet));
  assert.equal(num(quiet.k, plain.value), 0);
  const heard = setup();
  const { k } = heard;
  const told: string[] = [];
  let asked = false;
  k.observe((seen) => {
    told.push(seen.kind === "specializing" ? seen.did.what : seen.kind);
    if (seen.kind === "specializing" && seen.did.what === "begun" && !asked) {
      asked = true;
      return "pause";
    }
  });
  const first = k.evaluate(program(heard));
  assert.equal(first.ended, "paused");
  // Everything of the specialization was told before the run stopped, its end among it.
  const since = told.slice(told.indexOf("begun") + 1);
  assert.equal(first.toldSince, since.length);
  assert.ok(since.includes("ended"), since.join(" "));
  assert.ok(!since.includes("call") || since.indexOf("call") > since.lastIndexOf("ended"), "nothing of the run after the specialization was begun before the pause");
  const rest = k.advance();
  assert.equal(rest.ended, "complete");
  assert.equal(num(k, k.current(first.value)), 0);
  assert.equal(first.steps + rest.steps, plain.steps);
  k.observe(undefined);
});

// ---- An expression evaluated in the scope of a pause ---------------------------

test("an expression evaluated in the scope of a pause reads the names of the open call, performs nothing, and leaves the run its steps", () => {
  const quiet = setup();
  const plain = quiet.k.evaluate(countingUp(quiet));
  const heard = { ...setup(), said: [] as number[] };
  const { k, add, call } = heard;
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (heard.said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const [x, acc, step] = ["x", "acc", "t.step"].map((n) => k.symbol(n));
  // `within` is read only with `speculative`, and only at a pause.
  assert.throws(() => k.evaluate(x, { within: 0 }), /speculative/);
  assert.throws(() => k.evaluate(x, { speculative: true, within: 0 }), /only at a pause/);
  let calls = 0;
  k.observe((seen) => (seen.kind === "call" && ++calls === 3 ? "pause" : undefined));
  const first = k.evaluate(countingUp(heard));
  assert.equal(first.ended, "paused");
  k.observe(undefined);
  // The open calls, innermost first: count(3, 2), count(4, 1), count(5, 0). In each, x + acc is 5; where the body is begun, `step` is acc + 1.
  const at = (e: Value, within: number) => k.evaluate(e, { speculative: true, steps: 1_000, within });
  assert.deepEqual([0, 1, 2].map((n) => num(k, at(call(add, x, acc), n).value)), [5, 5, 5]);
  assert.deepEqual([0, 1, 2].map((n) => num(k, at(x, n).value)), [3, 4, 5]);
  assert.deepEqual([1, 2].map((n) => num(k, at(step, n).value)), [2, 1]);
  // The innermost call is about to be begun: the block of its body is not open, so the name it binds is not there to read.
  assert.equal(at(step, 0).refuted, true);
  // Nothing is performed: an effect stays in what is left.
  const left = at(call(say, x), 0);
  assert.deepEqual(heard.said, []);
  assert.equal(k.kind(left.value), "expression");
  // A number that names no open call is refused.
  assert.throws(() => at(x, 3), /names no open call/);
  assert.throws(() => at(x, -1), /names no open call/);
  // The run goes on in the steps it would have taken: what the expressions evaluated was not kept for it.
  const rest = k.advance();
  assert.equal(rest.ended, "complete");
  assert.equal(num(k, k.current(first.value)), 5);
  assert.equal(first.steps + rest.steps, plain.steps, "the run took the steps of a plain run");
  // The run is over: there is no pause to evaluate in the scope of.
  assert.throws(() => at(x, 0), /only at a pause/);
});
