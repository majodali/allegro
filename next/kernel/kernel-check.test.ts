// Tests of the kernel through its interface: a check reaches every
// claim, and an evaluation ahead of what is done leaves what it did not
// touch.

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
import { byte, check, form, hash, listening, num, place, sayer, setup, within } from "./kernel-testing.js";

// ---- Check reaches every claim ------------------------------------------------
//
// "Check reaches every claim": `check` evaluates ahead, takes both branches of an unknown
// conditional, and then goes over everything the evaluation left untouched.

/** The records of a check or an evaluation, each as "line: decided refuted waiting". */
const recordsOf = (r: { claims: readonly { at?: { start: { line: number } }; decided: number; refuted: number; waiting: number }[] }) =>
  r.claims.map((c) => `${c.at?.start.line ?? "?"}: ${c.decided} ${c.refuted} ${c.waiting}`).sort();

test("check reaches a claim in a function nothing calls, in both branches of an unknown conditional, and in a binding nothing reads", () => {
  const { k, isZero, call, kp, said, say } = sayer();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const claimAt = (n: number, of: Value) => k.expression(kp("claim"), [of], line(n));
  const [f, g, unread, x, y, n] = [k.symbol("t.f"), k.symbol("t.g"), k.symbol("t.unread"), k.param("x"), k.param("y"), k.param("n")];
  // f(x) = if isZero(x) then claim(isZero(1)) else claim(isZero(x))       lines 2 and 3, never called
  // g(y) = claim(isZero(0))                                               line 5, never called
  // unread = claim(isZero(0))                                             line 6, never read
  // then(say(9), if isZero(n) then claim(isZero(0)) else claim(isZero(n)))  lines 8 and 9, n unknown
  const program = within(k, [
    [f, k.composedFunction([x], k.expression(kp("if"), [call(isZero, x), claimAt(2, call(isZero, byte(k, 1))), claimAt(3, call(isZero, x))]))],
    [g, k.composedFunction([y], claimAt(5, call(isZero, byte(k, 0))))],
    [unread, claimAt(6, call(isZero, byte(k, 0)))],
  ], call(kp("then"), call(say, byte(k, 9)), k.expression(kp("if"), [call(isZero, n), claimAt(8, call(isZero, byte(k, 0))), claimAt(9, call(isZero, n))])));
  const checked = check(k, program, { steps: 10_000 });
  assert.equal(checked.ended, "complete");
  assert.equal(checked.refuted, false, "one branch of a function nothing calls is refuted, and the program is not");
  assert.deepEqual(said, [], "nothing is performed");
  assert.equal(k.kind(checked.value), "expression", "what is left is given");
  assert.deepEqual(recordsOf(checked), ["2: 0 1 0", "3: 0 0 1", "5: 1 0 0", "6: 1 0 0", "8: 1 0 0", "9: 0 0 1"]);
  assert.deepEqual(checked.refutations, [], "a refuted claim is in the claims' records, and not listed a second time");
  // Ordinary evaluation of the same program reaches none of them: its condition is unknown and nothing calls f or g.
  assert.deepEqual(recordsOf(k.evaluate(program)), []);
});

test("check takes one branch where the condition is known, and reaches an argument nothing needs and an entry nothing reads", () => {
  const { k, isZero, call, kp } = setup();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const claimAt = (n: number, of: Value) => k.expression(kp("claim"), [of], line(n));
  const a = k.param("a");
  const ignores = k.composedFunction([a], byte(k, 0));
  // [ if isZero(0) then claim(isZero(0)) else claim(isZero(1)),  ignores(claim(isZero(0))),  claim(isZero(0)) ]
  const program = k.structure([
    [null, k.expression(kp("if"), [call(isZero, byte(k, 0)), claimAt(1, call(isZero, byte(k, 0))), claimAt(2, call(isZero, byte(k, 1)))])],
    [null, call(ignores, claimAt(3, call(isZero, byte(k, 0))))],
    [null, claimAt(4, call(isZero, byte(k, 0)))],
  ]);
  const checked = check(k, program, { steps: 10_000 });
  // Line 2 is in the branch a known condition does not take: it cannot be reached, and has no record.
  assert.deepEqual(recordsOf(checked), ["1: 1 0 0", "3: 1 0 0", "4: 1 0 0"]);
});

test("check finds a refutation that is no claim, says where, and tells a host that listens", () => {
  const { k, add, call, told } = listening();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const [f, x] = [k.symbol("t.f"), k.param("x")];
  // f(x) = x + nowhere      -- the name nowhere is bound by nothing; f is never called
  const program = within(k, [[f, k.composedFunction([x], k.expression(add, [x, k.symbol("t.nowhere")], line(2)), line(2))]], byte(k, 1));
  const checked = check(k, program, { steps: 10_000 });
  assert.equal(checked.refuted, false);
  assert.equal(num(k, checked.value), 1);
  assert.equal(checked.refutations?.length, 1);
  assert.match(checked.refutations?.[0].reason ?? "", /t\.nowhere is bound by no block/);
  assert.equal(checked.refutations?.[0].at?.start.line, 2);
  // A host that listens is told of no refutation here. Whoever checks
  // evaluates the function by itself, and that evaluation's own result is the refutation: there is no part to tell of.
  // A part of one evaluation that is refuted is told: the test after this one holds it, for a conditional's branch.
  assert.deepEqual(told.filter((t) => t.startsWith("refutation")), []);
  // An evaluation gives no such list.
  assert.equal(k.evaluate(program).refutations, undefined);
});

test("a host that listens is told of a refuted part of a speculative evaluation: a branch under a condition it cannot decide", () => {
  const { k, add, isZero, call, kp, told } = listening();
  const line = (n: number) => place("m.alg", n, 1, 10);
  // if isZero(n) then 1 + nowhere else 2, with n unknown: one branch is refuted, and the whole is not.
  const r = k.evaluate(k.expression(kp("if"), [call(isZero, k.param("n")), k.expression(add, [byte(k, 1), k.symbol("t.nowhere")], line(2)), byte(k, 2)], line(1)), { steps: 1_000, speculative: true });
  assert.equal(r.refuted, false);
  assert.equal(r.refutations?.length, 1);
  assert.match(r.refutations?.[0].reason ?? "", /t\.nowhere is bound by no block/);
  assert.ok(told.some((t) => /^refutation@2 .*t\.nowhere is bound by no block/.test(t)), `the host is told of it, with the reason: ${JSON.stringify(told)}`);
});

test("check of a function that calls itself ends, and a function a call opened with known values is specialized as well", () => {
  const { k, add, dec, isZero, call, kp } = setup();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const [count, n] = [k.symbol("t.count"), k.param("n")];
  // count(n) = then(claim(isZero(isZero-of-nothing...)), ...) is too much: count(n) = if isZero(n) then 0 else 1 + count(n - 1), with a claim on n at line 2
  const body = call(kp("then"), k.expression(kp("claim"), [call(isZero, call(dec, call(add, n, byte(k, 1))))], line(2)), call(kp("if"), call(isZero, n), byte(k, 0), call(add, byte(k, 1), call(count, call(dec, n)))));
  const program = within(k, [[count, k.composedFunction([n], body)]], call(count, byte(k, 0)));
  const checked = check(k, program, { steps: 10_000 });
  assert.equal(checked.ended, "complete");
  assert.equal(num(k, checked.value), 0);
  // The call count(0) decides the claim for 0; the function is then evaluated with n unknown, where the claim waits.
  assert.deepEqual(recordsOf(checked), ["2: 1 0 1"]);
  // A budget too small ends the check at its limit, with the records so far.
  const short = check(k, program, { steps: 6 });
  assert.equal(short.ended, "limit");
});

test("a host that listens to a check is told that a conditional under an unknown condition had both branches evaluated", () => {
  const { k, isZero, call, kp, told } = listening();
  const line = (n: number) => place("m.alg", n, 1, 10);
  check(k, k.expression(kp("if"), [call(isZero, k.param("n")), byte(k, 1), byte(k, 2)], line(4)), { steps: 1_000 });
  assert.deepEqual(told, ["branch@4 both ahead"]);
});

// ---- Four more things a check holds ----------------

test("a check opens a call a run would make, a function that calls itself among them: a claim that rests on one is decided or refuted", () => {
  const { k, dec, isZero, call, kp } = setup();
  const [down, n] = [k.symbol("t.down"), k.param("n")];
  // down(n) = if isZero(n) then n else down(dec(n))
  const fn = k.composedFunction([n], k.expression(kp("if"), [call(isZero, n), n, call(down, call(dec, n))]));
  const claiming = (of: Value) => within(k, [[down, fn]], call(kp("claim"), of));
  // down(2) is 0: the claim that it is zero is decided, and nothing waits.
  const holds = check(k, claiming(call(isZero, call(down, byte(k, 2)))), { steps: 10_000 });
  assert.equal(holds.ended, "complete");
  assert.equal(holds.refuted, false);
  assert.deepEqual(holds.claims.map((c) => [c.decided > 0, c.waiting, c.refuted]), [[true, 0, 0]]);
  // The claim that dec(down(2)) is zero is false, and a check finds it as a run does.
  const fails = check(k, claiming(call(isZero, call(dec, call(down, byte(k, 2))))), { steps: 10_000 });
  assert.equal(fails.refuted, true);
  assert.deepEqual(fails.claims.map((c) => [c.decided, c.waiting, c.refuted > 0]), [[0, 0, true]]);
  assert.equal(k.evaluate(claiming(call(isZero, call(dec, call(down, byte(k, 2)))))).refuted, true, "as a run finds it");
  // Under a condition the check cannot decide, a function being opened stays a call: the check ends.
  const unknown = check(k, within(k, [[down, fn]], call(down, k.cell())), { steps: 10_000 });
  assert.equal(unknown.ended, "complete");
  assert.ok(unknown.steps < 200, `${unknown.steps} steps`);
});

test("what a check leaves waiting does not outlast it: a run after it in the same kernel counts no claim as waiting", () => {
  const { k, call, kp } = setup();
  const x = k.param("x");
  const f = k.composedFunction([x], call(kp("claim"), x));
  const checked = check(k, call(f, k.cell()), { steps: 10_000 });
  assert.ok(checked.claims[0].waiting > 0, "the check itself says the claim waits");
  const run = k.evaluate(call(f, k.bits(Uint8Array.of(1), 1)));
  assert.deepEqual(run.claims.map((c) => [c.decided, c.waiting]), [[1, 0]]);
  assert.deepEqual(k.waiting(), []);
  // A claim that waited before the check still waits after it.
  const { k: k2, call: call2, kp: kp2 } = setup();
  const cell = k2.cell();
  const before = k2.evaluate(call2(kp2("claim"), cell));
  assert.equal(before.claims[0].waiting, 1);
  check(k2, call2(kp2("claim"), k2.cell()), { steps: 1_000 });
  assert.equal(k2.waiting().length, 1, "the earlier claim is still waiting");
  // And it is still counted so: filling its cell with something that is no truth leaves the record to show.
  const filled = k2.fill(cell, k2.bits(Uint8Array.of(1), 1));
  assert.deepEqual(filled.claims.map((c) => [c.decided, c.waiting]), [[1, 0]], "decided once, and no longer waiting: the count went from one to none, not below");
});

test("a check opens a function nothing binds by name: one written as an entry, and one handed to a function that does not call it", () => {
  const { k, isZero, call, kp } = setup();
  const [x, f, kept] = [k.param("x"), k.param("f"), k.symbol("t.kept")];
  const falseClaim = () => k.composedFunction([x], call(kp("claim"), call(isZero, byte(k, 1))));
  // kept = [x => claim(isZero(1))], and nothing reads kept.
  const inEntry = check(k, within(k, [[kept, k.structure([[null, falseClaim()]])]], byte(k, 0)), { steps: 10_000 });
  assert.deepEqual(inEntry.claims.map((c) => c.refuted), [1]);
  // (f => 0)(x => claim(isZero(1))): the function handed over is never called.
  const handed = check(k, call(k.composedFunction([f], byte(k, 0)), falseClaim()), { steps: 10_000 });
  assert.deepEqual(handed.claims.map((c) => c.refuted), [1]);
  // A run of either finds nothing: the claim is never reached.
  assert.deepEqual(k.evaluate(call(k.composedFunction([f], byte(k, 0)), falseClaim())).claims, []);
});

// ---- An evaluation ahead of what is done, and what it leaves untouched -------
//
// A check is an ordinary evaluation with two things asked of it,
// to perform nothing and to take both branches, and whoever asks chooses what else is gone
// into, from a list of what the evaluation did not touch.

/** The same program as the check's first test: lines 2 and 3 in f, 5 in g, 6 in a binding nothing reads, 8 and 9 under an unknown condition. */
function untouchedProgram() {
  const base = sayer();
  const { k, isZero, call, kp, say } = base;
  const line = (n: number) => place("m.alg", n, 1, 10);
  const claimAt = (n: number, of: Value) => k.expression(kp("claim"), [of], line(n));
  const [f, g, unread, x, y, n] = [k.symbol("t.f"), k.symbol("t.g"), k.symbol("t.unread"), k.param("x"), k.param("y"), k.param("n")];
  const fFn = k.composedFunction([x], k.expression(kp("if"), [call(isZero, x), claimAt(2, call(isZero, byte(k, 1))), claimAt(3, call(isZero, x))]), line(1));
  const gFn = k.composedFunction([y], claimAt(5, call(isZero, byte(k, 0))), line(4));
  // then(say(9), also(g(0), if isZero(n) then claim(isZero(0)) else claim(isZero(n))))
  const program = within(k, [[f, fFn], [g, gFn], [unread, claimAt(6, call(isZero, byte(k, 0)))]], call(kp("then"), call(say, byte(k, 9)), call(kp("also"), call(g, byte(k, 0)), k.expression(kp("if"), [call(isZero, n), claimAt(8, call(isZero, byte(k, 0))), claimAt(9, call(isZero, n))]))));
  return { ...base, program };
}

test("a speculative evaluation performs nothing and takes both branches, and goes into nothing a run would not reach", () => {
  const { k, said, program } = untouchedProgram();
  const r = k.evaluate(program, { steps: 10_000, speculative: true });
  assert.equal(r.ended, "complete");
  assert.equal(r.refuted, false);
  assert.deepEqual(said, [], "nothing is performed");
  // The claim in g, which is called, and both branches of the condition on n. Not f, which nothing calls, nor the binding nothing reads.
  assert.deepEqual(recordsOf(r), ["5: 1 0 0", "8: 1 0 0", "9: 0 0 1"]);
  assert.equal(k.kind(r.value), "expression", "what is left is given");
});

test("it lists what it did not go into: each function, called or not, and a binding nothing read, each with its place", () => {
  const { k, program } = untouchedProgram();
  const r = k.evaluate(program, { steps: 10_000, speculative: true });
  const shown = (r.untouched ?? []).map((u) => `${u.kind}${u.kind === "function" ? ` of ${u.parameters}${u.called ? ", called" : ""}` : ""} at ${u.at?.start.line ?? "?"}`).sort();
  assert.deepEqual(shown, ["binding at 6", "function of 1 at 1", "function of 1, called at 4"]);
  // An ordinary evaluation lists nothing.
  assert.equal(k.evaluate(byte(k, 1)).untouched, undefined);
});

test("whoever asked evaluates what it chooses of the list: a binding nothing read, and a function for every argument", () => {
  const { k, call, said, program } = untouchedProgram();
  const r = k.evaluate(program, { steps: 10_000, speculative: true });
  const of = (kind: string, line: number) => (r.untouched ?? []).find((u) => u.kind === kind && u.at?.start.line === line)!;
  // The binding nothing read: its claim is decided.
  const binding = k.evaluate(of("binding", 6).value, { steps: 10_000, speculative: true });
  assert.deepEqual(recordsOf(binding), ["6: 1 0 0"]);
  // f for every argument: an unfilled cell for its one parameter. One branch is refuted whatever x is; the other waits on x.
  const f = of("function", 1);
  assert.ok(f.kind === "function" && !f.called && f.parameters === 1);
  const general = k.evaluate(call(f.value, k.cell()), { steps: 10_000, speculative: true });
  assert.deepEqual(recordsOf(general), ["2: 0 1 0", "3: 0 0 1"]);
  assert.equal(general.refuted, false, "a branch is refuted, and the function is not");
  // g for every argument, though a call decided its claim already: the same claim, decided again, in a record of its own evaluation.
  const g = of("function", 4);
  assert.ok(g.kind === "function" && g.called);
  assert.deepEqual(recordsOf(k.evaluate(call(g.value, k.cell()), { steps: 10_000, speculative: true })), ["5: 1 0 0"]);
  assert.deepEqual(said, [], "nothing was performed by any of them");
});

test("an argument a function did not need and an entry nothing read are listed, and a function written as one of them", () => {
  const { k, isZero, call, kp } = setup();
  const [x, ignores] = [k.param("x"), k.param("ignored")];
  const line = (n: number) => place("m.alg", n, 1, 10);
  const falseClaim = (n: number) => k.expression(kp("claim"), [call(isZero, byte(k, 1))], line(n));
  // (ignored => 0)(claim at line 1): the argument is never needed.
  const argument = k.evaluate(call(k.composedFunction([ignores], byte(k, 0)), falseClaim(1)), { steps: 1_000, speculative: true });
  assert.deepEqual(argument.claims, []);
  const left = (argument.untouched ?? []).filter((u) => u.kind === "argument");
  assert.equal(left.length, 1);
  assert.deepEqual(recordsOf(k.evaluate(left[0].value, { steps: 1_000, speculative: true })), ["1: 0 1 0"]);
  // [claim at line 2, x => claim at line 3]: the entries are never read, and the function is never called.
  const entries = k.evaluate(k.structure([[null, falseClaim(2)], [null, k.composedFunction([x], falseClaim(3), line(3))]]), { steps: 1_000, speculative: true });
  assert.deepEqual(entries.claims, []);
  const kinds = (entries.untouched ?? []).map((u) => `${u.kind}${u.kind === "function" && u.called ? ", called" : ""}`).sort();
  assert.deepEqual(kinds, ["entry", "function"]);
});

test("nothing of a speculative evaluation stays in the kernel: no claim waits after it, and a module it instantiated is instantiated again by a run", () => {
  const { k, add, call, kp } = setup();
  const x = k.param("x");
  const f = k.composedFunction([x], call(kp("claim"), x));
  const ahead = k.evaluate(call(f, k.cell()), { steps: 1_000, speculative: true });
  assert.deepEqual(ahead.claims.map((c) => [c.decided, c.waiting]), [[0, 1]], "the evaluation itself says the claim waits");
  assert.deepEqual(k.waiting(), []);
  assert.deepEqual(k.evaluate(call(f, k.bits(Uint8Array.of(1), 1))).claims.map((c) => [c.decided, c.waiting]), [[1, 0]]);
  // A module of no parameters: an instance is made once for each set of arguments, so a run would
  // find the one a speculative evaluation made, already evaluated, and evaluate nothing.
  const m = k.module(k.composedFunction([], call(kp("then"), call(kp("claim"), k.bits(Uint8Array.of(1), 1)), call(add, byte(k, 1), byte(k, 1)))), 0);
  assert.equal(k.evaluate(call(m), { steps: 1_000, speculative: true }).claims.length, 1);
  assert.equal(k.evaluate(call(m)).claims.length, 1, "the run makes its own instance and its claim is counted");
  // The same holds after a check.
  const m2 = k.module(k.composedFunction([], call(kp("then"), call(kp("claim"), k.bits(Uint8Array.of(1), 1)), call(add, byte(k, 2), byte(k, 1)))), 0);
  check(k, call(m2), { steps: 1_000 });
  assert.equal(k.evaluate(call(m2)).claims.length, 1);
});

test("a module's function is a function called, and a speculative evaluation has a budget", () => {
  const { k, dec, isZero, call, kp } = setup();
  const m = k.module(k.composedFunction([], byte(k, 3)), 0);
  const r = k.evaluate(call(m), { steps: 1_000, speculative: true });
  assert.deepEqual((r.untouched ?? []).map((u) => [u.kind, u.kind === "function" && u.called]), [["function", true]]);
  // A function that calls itself for ever is opened as a run would open it, until the steps are spent.
  const [loop, n] = [k.symbol("t.loop"), k.param("n")];
  const forever = within(k, [[loop, k.composedFunction([n], k.expression(kp("if"), [call(isZero, byte(k, 1)), n, call(loop, call(dec, n))]))]], call(loop, byte(k, 0)));
  assert.equal(k.evaluate(forever, { steps: 500, speculative: true }).ended, "limit");
});

// `check` above is the test file's own, so the comparison holds the helper to the loop written out here.
test("a check is a speculative evaluation and then all it left untouched: the two find the same claims", () => {
  const { k, call, program } = untouchedProgram();
  const checked = recordsOf(check(k, program, { steps: 10_000 })).map((r) => r.split(":")[0]);
  // By hand: the evaluation, then every binding, argument and entry, and every function with unfilled cells, until nothing is left.
  const lines = new Set<string>();
  const todo: Value[] = [program];
  const gone = new Set<Value>();
  while (todo.length > 0) {
    const r = k.evaluate(todo.pop()!, { steps: 10_000, speculative: true });
    recordsOf(r).forEach((x) => lines.add(x.split(":")[0]));
    for (const u of r.untouched ?? []) {
      if (gone.has(u.value)) continue;
      gone.add(u.value);
      todo.push(u.kind === "function" ? call(u.value, ...Array.from({ length: u.parameters }, () => k.cell())) : u.value);
    }
  }
  assert.deepEqual([...lines].sort(), [...new Set(checked)].sort());
  assert.deepEqual([...lines].sort(), ["2", "3", "5", "6", "8", "9"]);
});

test("the list has a function once, however often it was closed or copied, and no binding that was read", () => {
  const { k, add, isZero, call, kp } = setup();
  const line = (n: number) => place("m.alg", n, 1, 10);
  const [g, read, unread, inner, y, x, z] = [k.symbol("t.g"), k.symbol("t.read"), k.symbol("t.unread"), k.symbol("t.inner"), k.param("y"), k.param("x"), k.param("z")];
  const shown = (r: { untouched?: readonly Untouched[] }) => (r.untouched ?? []).map((u) => `${u.kind}${u.kind === "function" && u.called ? ", called" : ""} at ${u.at?.start.line ?? "?"}`).sort();
  // g is bound in the outer block and called twice from an inner one, where it is closed anew.
  const gFn = k.composedFunction([y], call(add, y, byte(k, 1)), line(1));
  const twice = within(k, [[g, gFn], [read, k.expression(add, [byte(k, 1), byte(k, 2)], line(2))], [unread, k.expression(add, [byte(k, 3), byte(k, 4)], line(3))]],
    within(k, [[inner, byte(k, 0)]], call(add, call(g, read), call(g, byte(k, 5)))));
  assert.deepEqual(shown(k.evaluate(twice, { steps: 1_000, speculative: true })), ["binding at 3", "function, called at 1"]);
  // A function written inside another's body, which reads the outer one's parameter, is copied for each call of the outer one: it is one function.
  const outer = k.composedFunction([x], call(k.composedFunction([z], k.expression(kp("claim"), [call(isZero, call(add, z, x))]), line(5)), x), line(4));
  const copied = k.evaluate(within(k, [[g, outer]], call(kp("also"), call(g, byte(k, 0)), call(g, byte(k, 0)))), { steps: 1_000, speculative: true });
  assert.deepEqual(shown(copied), ["function, called at 4", "function, called at 5"]);
});

// The meaning rules written in Allegretto write a
// module's function as a description, and a description's own keys are symbols.
test("a description writes an entry keyed by a module's key as `keyed`, and the function built from it is the same module", () => {
  const { k, call, kp } = setup();
  const a = k.symbol("t.a");
  // module(key) => [ {a: 1, <key>: 42},  o => get(o, key) ]
  const [key, o] = [k.param("key"), k.param("o")];
  const fn = k.composedFunction([key], k.structure([[null, k.structure([[a, byte(k, 1)], [key, byte(k, 42)]])], [null, k.composedFunction([o], call(kp("get"), o, key))]]));
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), fn)).value;
  // The private entry is written with no key: {form: `keyed, key: <the parameter>, value: 42}.
  const holder = form(k, k.entriesOf(form(k, form(k, d).parts[1]).parts[0])[0][1]);
  assert.equal(holder.form, "structure");
  const [shown, hidden] = k.entriesOf(holder.parts[0]);
  assert.equal(k.symbolName(shown[0]!), "t.a");
  assert.equal(hidden[0], null);
  const written = form(k, hidden[1]);
  assert.equal(written.form, "keyed");
  assert.equal(form(k, written.parts[0]).form, "param");
  assert.equal(form(k, written.parts[1]).form, "bits");
  // Built again it is the same function: as a module it has the identity of the one written by hand.
  // (The entry `a` is keyed by its symbol in the description, as in the structure: were the symbol
  // quoted in the description, the structure built from it would have another identity.)
  const built = k.evaluate(call(kp("build"), d, k.structure([])));
  assert.equal(built.refuted, false);
  assert.equal(k.moduleOf(k.module(built.value, 1)), k.moduleOf(k.module(fn, 1)));
  // And its entry is private: not counted, and read by the function that holds the key.
  const [obj, read] = k.entriesOf(k.evaluate(call(k.module(built.value, 1))).value).map(([, v]) => k.evaluate(v).value);
  assert.equal(k.bitsOf(k.evaluate(call(kp("count"), obj)).value).bytes.reduce((n, b) => n * 256 + b, 0), 1, "the private entry is not counted");
  assert.equal(num(k, k.evaluate(call(read, obj)).value), 42);
});

test("build refuses a `keyed` entry whose key is neither a key nor a parameter, and one with a part missing", () => {
  const { k, call, kp } = setup();
  const s = (name: string) => k.symbol(name);
  const data = (formName: string, parts: Record<string, Value>) => k.structure([[s("form"), k.symbolData(formName)], ...Object.entries(parts).map(([n, v]) => [s(n), v] as const)]);
  const bits = (n: number) => data("bits", { value: byte(k, n) });
  // Only the description of a function is built: each structure is the body of a function of no parameter.
  const none = k.entriesOf(k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([], byte(k, 0)))).value)[1][1];
  const body = (d: Value) => data("function", { parameters: none, body: d });
  const holding = (entry: Value) => body(data("structure", { entries: k.structure([[null, entry]]) }));
  // A key that is bits: a description cannot make an entry at a place of its choosing.
  const byBits = k.evaluate(call(kp("build"), holding(data("keyed", { key: bits(1), value: bits(2) })), k.structure([])));
  assert.equal(byBits.refuted, true);
  assert.match(k.reasonOf(byBits.value) ?? "", /an entry's key in a description is a symbol, a key, or a parameter that stands for a key/);
  // No value.
  const half = k.evaluate(call(kp("build"), holding(data("keyed", { key: bits(1) })), k.structure([])));
  assert.equal(half.refuted, true);
  // `keyed` is read only where an entry has no key: under a symbol it is no description of a value.
  const named = k.evaluate(call(kp("build"), body(data("structure", { entries: k.structure([[s("t.a"), data("keyed", { key: bits(1), value: bits(7) })]]) })), k.structure([])));
  assert.match(k.reasonOf(named.value) ?? "", /not a description/);
});

// The loader written in Allegretto makes a module through a capability, which
// answers with the module's identity, since a primitive function returns data. `made` gives the module.
test("`made` gives the module this kernel made under an identity, and refutes where it made none", () => {
  const { k, add, call, kp } = setup();
  const n = k.param("n");
  // module(n) => [n + 1]
  const m = k.module(k.composedFunction([n], k.structure([[null, call(add, n, byte(k, 1))]])), 0, [{ role: "input", name: "n" }]);
  const identity = k.bits(new TextEncoder().encode(k.moduleOf(m) as string));
  const found = k.evaluate(call(kp("made"), identity));
  assert.equal(found.refuted, false);
  assert.equal(k.moduleOf(found.value), k.moduleOf(m), "it is the module, with its identity");
  // Called, it is the same module: one instance for the same argument.
  assert.equal(num(k, k.evaluate(call(kp("get"), call(found.value, byte(k, 4)), byte(k, 0))).value), 5);
  // An identity nothing was made under, in this kernel or at all.
  const none = k.evaluate(call(kp("made"), k.bits(new TextEncoder().encode("sha256:00"))));
  assert.match(k.reasonOf(none.value) ?? "", /no module of that identity was made in this kernel/);
  const { k: other, call: otherCall, kp: otherKp } = setup();
  assert.equal(other.evaluate(otherCall(otherKp("made"), other.bits(new TextEncoder().encode(k.moduleOf(m) as string)))).refuted, true, "another kernel has not made it");
  // What is no text is no identity.
  assert.match(k.reasonOf(k.evaluate(call(kp("made"), k.structure([]))).value) ?? "", /the identity of a module is a text/);
  // It makes nothing: a function that is no module is not found by any text.
  assert.equal(k.moduleOf(k.composedFunction([], byte(k, 1))), undefined);
});

// The host's stack. The machine keeps a function that calls itself off the host's stack,
// and an expression nested in its own arguments too.
test("an expression nested a thousand deep in its own arguments is evaluated", () => {
  const { k, add, call } = setup();
  const x = k.param("x");
  let body: Value = x;
  for (let i = 0; i < 1000; i++) body = call(add, x, body);
  const f = k.composedFunction([x], body);
  const r = k.evaluate(call(f, byte(k, 1)), { steps: 100_000 });
  assert.equal(r.ended, "complete");
  assert.equal(num(k, r.value), 1001 % 256);
  assert.equal(r.steps, 1001, "handing an evaluation to the run loop is no step");
  // Ahead of what is done, the same: the function specialized is the function, and answers as it does.
  const made = k.evaluate(call(k.kernelPrimitive("specialize"), f, k.bits(Uint8Array.of(0, 1, 0, 0))), { steps: 1_000_000 });
  assert.equal(k.kind(made.value), "composed-function");
  assert.equal(num(k, k.evaluate(call(made.value, byte(k, 2)), { steps: 100_000 }).value), 2002 % 256);
});

// Where what is left of a specialization reads a name of a block
// evaluated while specializing, the scope the name is read in holds the specialization's own
// unknowns and no call fills them. So the kernel writes the block out in what it makes.
test("a function written in a block of the body, left in what is specialized: the answer is the original's", () => {
  const { k, dec, isZero, call, kp } = setup();
  const [t, n] = [k.param("t"), k.param("n")];
  const walk = k.symbol("m.walk");
  // f = t => { walk = n => if isZero(n) then t else walk(dec(n)); walk(t) }
  const inner = k.composedFunction([n], call(kp("if"), call(isZero, n), t, call(walk, call(dec, n))));
  const f = k.composedFunction([t], call(kp("block"), k.structure([[walk, inner]]), call(walk, t)));
  assert.equal(num(k, k.evaluate(call(f, byte(k, 3))).value), 3);
  const made = k.evaluate(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 1, 0, 0))), { steps: 100_000 });
  assert.equal(k.kind(made.value), "composed-function");
  const r = k.evaluate(call(made.value, byte(k, 3)), { steps: 100_000 });
  assert.equal(k.kind(r.value), "bits", "what is made gives a value");
  assert.equal(num(k, r.value), 3);
  // The kernel writes the block out in what it makes, and makes a new function.
  assert.notEqual(made.value, f);
});

// A second measure beside steps. The depth of an
// evaluation is the most calls it kept waiting at once.
test("the depth of an evaluation: a function that calls itself and then adds goes deep, a loop does not", () => {
  const { k, add, dec, isZero, call, kp } = setup();
  const [n, s] = [k.param("n"), k.param("s")];
  const [sum, loop] = [k.symbol("m.sum"), k.symbol("m.loop")];
  // sum = n => if isZero(n) then 0 else add(n, sum(dec(n)));  loop = (n, s) => if isZero(n) then s else loop(dec(n), add(s, n))
  const sumFn = k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 0), call(add, n, call(sum, call(dec, n)))));
  const loopFn = k.composedFunction([n, s], call(kp("if"), call(isZero, n), s, call(loop, call(dec, n), call(add, s, n))));
  const both = (body: Value) => call(kp("block"), k.structure([[sum, sumFn], [loop, loopFn]]), body);
  const [deep, flat] = [k.evaluate(both(call(sum, byte(k, 100)))), k.evaluate(both(call(loop, byte(k, 100), byte(k, 0))))];
  assert.equal(num(k, deep.value), 5050 % 256);
  assert.equal(num(k, flat.value), 5050 % 256);
  assert.ok((deep.depth ?? 0) >= 100, `the sum's depth is ${deep.depth}`);
  assert.ok((flat.depth ?? 0) < 20, `the loop's depth is ${flat.depth}`);
});

// A specialized instance is made once and called from anywhere, so
// its body is evaluated knowing nothing of the branch that first reached it. A specialized instance's
// unknowns are its own parameters, and a fact about the caller's expressions matches none
// of them. What is no parameter and yet not known is a cell not yet filled: a fact about
// one would match inside a specialized instance. Here `g` tests the cell `c`, and is reached from both
// branches of a test of `c`. Evaluated with what the first branch knows, the one specialized instance of
// `g` would answer 10 whatever `c` turns out to be.
for (const filled of [1, 2]) {
  test(`a specialized instance's body knows nothing of the branch that reached it: a cell tested outside and inside, filled with ${filled}`, () => {
    const { k, dec, isZero, call, kp } = setup();
    const c = k.cell();
    const [t, q, n] = [k.param("t"), k.param("q"), k.param("n")];
    const g = k.symbol("m.g");
    const isOne = () => call(kp("same"), c, byte(k, 1));
    // g = (q, n) => if isZero(n) then (if c == 1 then 10 else 20) else g(q, dec(n))
    const gFn = k.composedFunction([q, n], call(kp("if"), call(isZero, n), call(kp("if"), isOne(), byte(k, 10), byte(k, 20)), call(g, q, call(dec, n))));
    // f = t => if c == 1 then g(7, t) else g(7, t)
    const f = k.composedFunction([t], call(kp("if"), isOne(), call(g, byte(k, 7), t), call(g, byte(k, 7), t)));
    const inBlock = (body: Value) => call(kp("block"), k.structure([[g, gFn]]), body);
    const made = k.evaluate(inBlock(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 1, 0, 0)))), { steps: 100_000 });
    assert.equal(k.kind(k.current(made.value)), "composed-function");
    k.fill(c, byte(k, filled));
    const [plain, special] = [k.evaluate(inBlock(call(f, byte(k, 3)))), k.evaluate(call(k.current(made.value), byte(k, 3)))];
    assert.equal(num(k, k.current(plain.value)), filled === 1 ? 10 : 20);
    assert.equal(num(k, k.current(special.value)), filled === 1 ? 10 : 20, "the function made answers as the original");
  });
}

test("a function specialized keeps what its answer rests on: a restored outcome still names its builder", () => {
  const s = setup();
  const { k, isZero, call, kp } = s;
  const n = k.param("n");
  const claim = call(kp("claim"), call(isZero, byte(k, 5)));
  const fn = k.composedFunction([n], claim);
  const grounds: Rest[] = [{ kind: "primitive", hash: hash(4), name: "isZero" }];
  k.restore(claim, fn, "team-build", grounds, k.claimKey(claim, fn, grounds));
  const budget = new Uint8Array(4);
  new DataView(budget.buffer).setUint32(0, 2000);
  const made = k.evaluate(call(kp("specialize"), fn, k.bits(budget))).value;
  assert.equal(k.kind(k.current(made)), "composed-function");
  for (const f of [fn, made]) {
    const r = k.evaluate(call(f, byte(k, 5)));
    assert.equal(k.outcomeOf(r.value), "decided");
    assert.deepEqual(k.restsOn(r.value), [{ kind: "builder", builder: "team-build" }, ...grounds]);
    const outer = k.evaluate(call(kp("claim"), call(f, byte(k, 5))));
    assert.ok(k.restsOn(outer.value).some((x) => x.kind === "builder"), "what rests on a restored outcome names the builder too");
  }
});

test("a function handed to itself keeps its parameters: each call has its own arguments", () => {
  const { k, add, dec, isZero, call, kp } = setup();
  const [f, n, a] = [k.param("f"), k.param("n"), k.param("a")];
  // (f, n, a) => if n == 0 then a else f(f, n - 1, a + n)
  const loop = k.composedFunction([f, n, a], call(kp("if"), call(isZero, n), a, call(f, f, call(dec, n), call(add, a, n))));
  const r = k.evaluate(call(loop, loop, byte(k, 5), byte(k, 0)), { steps: 1000 });
  assert.equal(r.ended, "complete");
  assert.equal(num(k, r.value), 15);
});

test("a function made in a call holds what that call was given, after the call and beside another call's", () => {
  const { k, add, call } = setup();
  const [n, x, g] = [k.param("n"), k.param("x"), k.param("g")];
  // n => {made: x => x + n}: the function is written inside a structure, and read out of it after the call.
  const maker = k.composedFunction([n], k.structure([[k.symbol("m.made"), k.composedFunction([x], call(add, x, n))]]));
  const [one, two] = [k.evaluate(call(maker, byte(k, 1))).value, k.evaluate(call(maker, byte(k, 2))).value];
  const read = (s: Value): Value => k.entriesOf(s)[0][1];
  assert.equal(num(k, k.evaluate(call(read(one), byte(k, 10))).value), 11);
  assert.equal(num(k, k.evaluate(call(read(two), byte(k, 10))).value), 12);
  // Handed on to another call, whose own parameter is named alike, it still holds its own.
  const apply = k.composedFunction([g, n], call(g, n));
  assert.equal(num(k, k.evaluate(call(apply, read(one), byte(k, 20))).value), 21);
});

test("a parameter handed on as an argument, bound in a block, or written as an entry is what the call was given", () => {
  const { k, add, call, kp } = setup();
  const [n, m] = [k.param("n"), k.param("m")];
  const kept = k.symbol("m.kept");
  const inner = k.composedFunction([m], call(add, m, m));
  // n => { kept = n; inner(kept) + inner(n) }
  const viaBlock = k.composedFunction([n], call(kp("block"), k.structure([[kept, n]]), call(add, call(inner, kept), call(inner, n))));
  assert.equal(num(k, k.evaluate(call(viaBlock, byte(k, 3))).value), 12);
  // n => [n, n + n]: each entry read after the call.
  const viaEntry = k.composedFunction([n], k.structure([[null, n], [null, call(add, n, n)]]));
  const s = k.evaluate(call(viaEntry, byte(k, 4))).value;
  assert.deepEqual(k.entriesOf(s).map(([, e]) => num(k, k.evaluate(e).value)), [4, 8]);
});
