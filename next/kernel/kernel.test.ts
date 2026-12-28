// Tests of the kernel, made only through the kernel's interface, as host
// code would: what it is, the values it makes, and how it evaluates.
// In the last tests a saved program is loaded and run by the launcher.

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
import { byte, hash, num, setup, truth, whole, within } from "./kernel-testing.js";

test("the kernel is passive and states its interface", () => {
  const k = createKernel();
  assert.equal(k.interfaceVersion, 3);
  assert.deepEqual(k.waiting(), []);
  // With nothing to do, there are no records of claims.
  assert.deepEqual(k.advance(), { ended: "complete", steps: 0, refuted: [], claims: [] });
  assert.deepEqual([...k.kernelPrimitiveNames()].sort(), ["also", "apply", "assume", "attempt", "block", "build", "carried", "claim", "count", "describe", "first", "get", "if", "join", "key", "kind", "length", "made", "put", "refuse", "register", "same", "sample", "slice", "specialize", "spelling", "symbol", "then", "undecided"]);
});

test("values of the seven kinds are made and read back", () => {
  const { k, add } = setup();
  const p = k.param("x");
  const s = k.symbol("m.name");
  assert.equal(k.symbol("m.name"), s, "a symbol is the same for the same name");
  const st = k.structure([[null, byte(k, 1)], [s, byte(k, 2)]]);
  const e = k.expression(add, [byte(k, 1), p]);
  const f = k.composedFunction([p], e);
  assert.deepEqual([byte(k, 7), s, p, e, f, add, st].map((v) => k.kind(v)), ["bits", "symbol", "param", "expression", "composed-function", "primitive-function", "structure"]);
  assert.equal(k.symbolName(s), "m.name");
  assert.equal(k.paramName(p), "x");
  assert.equal(k.entriesOf(st).length, 2);
  assert.equal(k.expressionOf(e).args[1], p);
  assert.equal(k.composedFunctionOf(f).body, e);
  assert.deepEqual(k.primitiveFunctionOf(add), { purity: "pure", hash: hash(1), name: "add", arity: 2 });
  assert.throws(() => k.bitsOf(s), InterfaceError);
  assert.throws(() => k.composedFunction([p, p], e), InterfaceError);
});

test("a call of a composed function is evaluated by evaluating its body", () => {
  const { k, add, mul, call } = setup();
  const x = k.param("x");
  const y = k.param("y");
  const f = k.composedFunction([x, y], call(add, call(mul, x, x), y)); // x*x + y
  const r = k.evaluate(call(f, byte(k, 3), byte(k, 4)));
  assert.equal(num(k, r.value), 13);
  assert.equal(r.ended, "complete");
  assert.equal(r.refuted, false);
  assert.equal(r.steps, 3, "three applications: f, mul, add");
});

test("functions are values: one can be passed and returned", () => {
  const { k, add, call } = setup();
  const f = k.param("f");
  const x = k.param("x");
  const twice = k.composedFunction([f, x], call(f, call(f, x)));
  const n = k.param("n");
  const addN = k.composedFunction([n], k.composedFunction([x], call(add, x, n))); // n => x => x + n
  const r = k.evaluate(call(twice, call(addN, byte(k, 5)), byte(k, 1)));
  assert.equal(num(k, r.value), 11);
});

test("a structure asked for in full has its entries evaluated, in order", () => {
  const { k, add, call } = setup();
  const s = k.structure([[null, call(add, byte(k, 1), byte(k, 2))], [k.symbol("m.b"), byte(k, 9)]]);
  const r = whole(k, s);
  const entries = k.entriesOf(r.value);
  assert.equal(num(k, entries[0][1]), 3);
  assert.equal(k.symbolName(entries[1][0] as Value), "m.b");
  // Asked for and no more, the structure is complete in shape and its first entry is not yet evaluated.
  const weak = k.evaluate(s);
  assert.equal(k.entriesOf(weak.value).length, 2);
  assert.equal(k.kind(k.entriesOf(weak.value)[0][1]), "expression");
  // The caller evaluates the entry it wants.
  assert.equal(num(k, k.evaluate(k.entriesOf(weak.value)[0][1]).value), 3);
  // Reading an entry gives its value, not the entry as written.
  const read = k.evaluate(call(k.kernelPrimitive("get"), s, byte(k, 0)));
  assert.equal(k.kind(read.value), "bits");
  assert.equal(num(k, read.value), 3);
  const keyed = k.evaluate(call(k.kernelPrimitive("get"), k.structure([[k.symbol("m.sum"), call(add, byte(k, 3), byte(k, 4))]]), k.symbolData("m.sum")));
  assert.equal(k.kind(keyed.value), "bits");
  assert.equal(num(k, keyed.value), 7);
  // An entry the caller evaluated that waits is taken up again when its value arrives.
  const c = k.cell();
  const waits = whole(k, k.structure([[null, call(add, c, byte(k, 1))], [null, call(add, byte(k, 2), byte(k, 2))]]));
  assert.equal(k.waiting().length, 1);
  k.fill(c, byte(k, 5), { hold: true });
  k.advance();
  assert.deepEqual(k.entriesOf(waits.value).map(([, v]) => num(k, k.current(v))), [6, 4]);
  assert.deepEqual(k.waiting(), []);
});

test("recursion on known arguments runs to its end", () => {
  const { k, mul, dec, isZero, call, kp } = setup();
  const n = k.param("n");
  const fact = k.symbol("m.fact");
  const factFn = k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 1), call(mul, n, call(fact, call(dec, n)))));
  assert.equal(num(k, k.evaluate(within(k, [[fact, factFn]], call(fact, byte(k, 5)))).value), 120);
});

test("a name no block binds is a refutation when it is needed, and a name gets a later value through a cell", () => {
  // Nothing can bind a free name, so it never waits.
  const { k, add, call, kp } = setup();
  const a = k.symbol("m.a");
  const r = k.evaluate(call(add, a, byte(k, 1)));
  assert.equal(r.refuted, true);
  assert.match(k.reasonOf(r.value) ?? "", /the name m\.a is bound by no block/);
  assert.deepEqual(k.waiting(), [], "a free name is not something that waits");
  // A free name nothing needs refutes nothing.
  assert.equal(num(k, k.evaluate(call(kp("if"), truth(k, true), byte(k, 7), a)).value), 7);
  // A value that arrives later: a block binds the name to a cell, and the host fills the cell.
  const c = k.cell();
  const waits = k.evaluate(within(k, [[a, c]], call(add, a, byte(k, 1))));
  assert.equal(waits.refuted, false);
  assert.equal(k.waiting().length, 1);
  k.fill(c, byte(k, 41), { hold: true });
  assert.deepEqual(k.advance().refuted, []);
  assert.equal(num(k, k.current(waits.value)), 42);
  assert.deepEqual(k.waiting(), []);
});

test("a binding is an expression, evaluated when it is needed and in its own block", () => {
  const { k, add, call } = setup();
  const [a, b] = [k.symbol("m.a"), k.symbol("m.b")];
  // b = a + 1, with a bound below it in the text; an inner block binds a again.
  const nested = within(k, [[b, call(add, a, byte(k, 1))], [a, byte(k, 10)]], within(k, [[a, byte(k, 99)]], k.structure([[null, b], [null, a]])));
  assert.deepEqual(k.entriesOf(whole(k, nested).value).map(([, v]) => num(k, v)), [11, 99], "b's own a, not the inner block's");
});

test("a function's names mean what they meant where the function was written", () => {
  const { k, add, call } = setup();
  const [x, f] = [k.symbol("m.x"), k.symbol("m.f")];
  const p = k.param("p");
  const home = within(k, [[x, byte(k, 1)], [f, k.composedFunction([p], call(add, p, x))]], within(k, [[x, byte(k, 100)]], call(f, byte(k, 1))));
  assert.equal(num(k, k.evaluate(home).value), 2);
});

test("nothing can be bound from outside: the interface has no call for it", () => {
  const { k, add, call } = setup();
  assert.equal((k as unknown as Record<string, unknown>).bind, undefined);
  // Two evaluations share nothing: a name one binds is free in the other.
  const a = k.symbol("m.a");
  assert.equal(num(k, k.evaluate(within(k, [[a, byte(k, 1)]], call(add, a, a))).value), 2);
  assert.equal(k.evaluate(call(add, a, a)).refuted, true);
});

test("a primitive runs only when its arguments are fully known", () => {
  const { k, add, call } = setup();
  const p = k.param("p");
  const r = k.evaluate(call(add, p, call(add, byte(k, 1), byte(k, 2))));
  const residual = k.expressionOf(r.value);
  assert.equal(residual.fn, add);
  assert.equal(residual.args[0], p);
  assert.equal(num(k, residual.args[1]), 3, "the known part is evaluated");
  assert.deepEqual(k.waiting(), [], "a parameter is unknown, and nothing will fill it");
});

test("a cell is filled once, and what waited on it is evaluated again by advance", () => {
  const { k, add, call } = setup();
  const [c1, c2] = [k.cell(), k.cell()];
  const r = k.evaluate(call(add, c1, c2));
  assert.equal(k.kind(r.value), "expression");
  assert.equal(k.waiting().length, 2);
  k.fill(c1, byte(k, 20), { hold: true });
  // The kernel takes the computation up where it stopped: the application was counted when
  // it began, and nothing is counted twice.
  assert.equal(k.advance().steps, 0);
  assert.equal(k.waiting().length, 1, "still waits on the other cell");
  k.fill(c2, byte(k, 22), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r.value)), 42);
  assert.equal(k.advance().steps, 0, "nothing became ready");
  assert.throws(() => k.fill(c1, byte(k, 0), { hold: true }), /already filled/);
  assert.throws(() => k.fill(k.cell(), k.param("p"), { hold: true }), /not plain data/);
});

test("the conditional needs only the branch taken, and waits when the condition is unknown", () => {
  const { k, add, call, kp } = setup();
  let ran = 0;
  const mark = k.primitiveFunction({ purity: "effectful", capability: "probe", part: "mark", arity: 0, run: (_a, c) => (ran++, c.structure([])) });
  const r1 = k.evaluate(call(kp("if"), truth(k, true), byte(k, 1), call(mark)));
  assert.equal(num(k, r1.value), 1);
  assert.equal(ran, 0, "the branch not taken is not evaluated");
  const c = k.cell();
  const r2 = k.evaluate(call(kp("if"), c, call(mark), call(add, byte(k, 1), byte(k, 1))));
  assert.equal(ran, 0, "neither branch is evaluated while the condition is unknown");
  k.fill(c, truth(k, false), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r2.value)), 2);
  assert.equal(ran, 0);
  const r3 = k.evaluate(call(kp("if"), byte(k, 1), byte(k, 1), byte(k, 2)));
  assert.equal(r3.refuted, true, "a byte is not a truth value");
  assert.match(k.reasonOf(r3.value) ?? "", /neither true nor false/);
});

test("an argument is evaluated when it is needed: a conditional written as a function needs no wrapper", () => {
  const { k, mul, dec, isZero, call, kp } = setup();
  const [c, a, b, n] = ["c", "a", "b", "n"].map((name) => k.param(name));
  const [choose, fact] = [k.symbol("m.choose"), k.symbol("m.fact")];
  const chooseFn = k.composedFunction([c, a, b], call(kp("if"), c, a, b));
  // The recursive call is an argument of `choose`. It is evaluated only when the branch is taken.
  const factFn = k.composedFunction([n], call(choose, call(isZero, n), byte(k, 1), call(mul, n, call(fact, call(dec, n)))));
  assert.equal(num(k, k.evaluate(within(k, [[choose, chooseFn], [fact, factFn]], call(fact, byte(k, 5)))).value), 120);
});

test("an argument nothing needs is never evaluated: its effect does not happen and its refutation marks nothing", () => {
  const { k, isZero, call, kp } = setup();
  let ran = 0;
  const mark = k.primitiveFunction({ purity: "effectful", capability: "probe", part: "mark", arity: 0, run: (_a, c) => (ran++, c.structure([])) });
  const [used, unused] = [k.param("used"), k.param("unused")];
  const first = k.composedFunction([used, unused], used);
  assert.equal(num(k, k.evaluate(call(first, byte(k, 7), call(mark))).value), 7);
  assert.equal(ran, 0);
  const r = k.evaluate(call(first, byte(k, 7), call(kp("claim"), call(isZero, byte(k, 1)))));
  assert.equal(r.refuted, false);
  assert.equal(k.evaluate(call(first, call(kp("claim"), call(isZero, byte(k, 1))), byte(k, 0))).refuted, true, "needed, it refutes");
});

test("an argument is evaluated at most once, however often it is used, and across an advance", () => {
  const { k, add, call } = setup();
  let ran = 0;
  const count = k.primitiveFunction({ purity: "effectful", capability: "probe", part: "count", arity: 0, run: (_a, c) => c.bits(Uint8Array.of(++ran)) });
  const x = k.param("x");
  const twice = k.composedFunction([x], call(add, x, call(add, x, x)));
  assert.equal(num(k, k.evaluate(call(twice, call(count))).value), 3, "1 + 1 + 1, not 1 + 2 + 3");
  assert.equal(ran, 1);
  // The same when the argument has to wait: what is left of it is still one thing.
  let wrote = 0;
  const write = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (wrote++, c.bits(c.bitsOf(a[0]).bytes)) });
  const cell = k.cell();
  const r = k.evaluate(call(twice, call(write, cell)));
  assert.equal(wrote, 0);
  k.fill(cell, byte(k, 5), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r.value)), 15);
  assert.equal(wrote, 1);
});

test("an argument is evaluated in the scope where it was written, wherever it ends up", () => {
  const { k, add, call } = setup();
  const [a, kept] = [k.symbol("m.a"), k.symbol("m.kept")];
  const [x, y] = [k.param("x"), k.param("y")];
  const keep = k.composedFunction([x], k.composedFunction([y], call(add, x, y))); // x => y => x + y
  // `a` is not needed where `keep(a)` is written; it is needed inside a block that binds another `a`.
  const program = within(k, [[a, byte(k, 1)], [kept, call(keep, a)]], within(k, [[a, byte(k, 100)]], call(kept, byte(k, 1))));
  assert.equal(num(k, k.evaluate(program).value), 2, "the `a` of where it was written");
});

test("an effect happens when its value is needed, and a structure does not need its entries", () => {
  const { k, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const [first, second] = [k.param("first"), k.param("second")];
  const swap = k.composedFunction([first, second], call(kp("then"), second, first));
  k.evaluate(call(swap, call(say, byte(k, 1)), call(say, byte(k, 2))));
  assert.deepEqual(said, [2, 1], "in the order the body needs them, not the order the call wrote them");
  // Building a structure performs nothing.
  said.length = 0;
  const pair = k.structure([[null, call(say, byte(k, 1))], [null, call(say, byte(k, 2))], [null, call(say, byte(k, 3))]]);
  const built = k.evaluate(pair);
  assert.deepEqual(said, []);
  // Reading an entry performs that entry's effect, once, however often it is read.
  const s = k.symbol("t.s");
  const twice = call(kp("block"), k.structure([[s, pair]]), call(kp("then"), call(kp("get"), s, byte(k, 2)), call(kp("then"), call(kp("get"), s, byte(k, 0)), call(kp("get"), s, byte(k, 2)))));
  assert.equal(num(k, k.evaluate(twice).value), 3);
  assert.deepEqual(said, [3, 1], "in the order read; the second entry is never read and never happens");
  // A primitive function needs its argument in full: every entry, in order.
  said.length = 0;
  const size = k.primitiveFunction({ purity: "pure", hash: hash(50), name: "size", arity: 1, run: (a, c) => c.bits(Uint8Array.of(c.entriesOf(a[0]).length)) });
  assert.equal(num(k, k.evaluate(call(size, pair)).value), 3);
  assert.deepEqual(said, [1, 2, 3]);
  // A caller that evaluates every entry performs each, in the order it reads them.
  said.length = 0;
  assert.equal(k.entriesOf(built.value).length, 3);
  whole(k, pair);
  assert.deepEqual(said, [1, 2, 3]);
});

test("then: the first is done, and then the second; a text's order becomes an order of effects", () => {
  const { k, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), c.structure([])) });
  const body = call(kp("then"), call(say, byte(k, 1)), call(kp("then"), call(say, byte(k, 2)), byte(k, 9)));
  const r = k.evaluate(body);
  assert.deepEqual(said, [1, 2]);
  assert.equal(num(k, r.value), 9, "its value is the second's");
  // Inside a function that does not use the first for its value, the first still happens.
  said.length = 0;
  const x = k.param("x");
  const twice = k.composedFunction([x], call(kp("then"), call(say, x), call(say, x)));
  k.evaluate(call(twice, byte(k, 5)));
  assert.deepEqual(said, [5, 5]);
});

test("then: while the first waits, nothing after it is performed, and a refutation after it is found at once", () => {
  const { k, isZero, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), c.structure([])) });
  const c = k.cell();
  k.evaluate(call(kp("then"), call(say, c), call(say, byte(k, 2))));
  assert.equal(k.waiting().length, 1);
  assert.deepEqual(said, [], "the second is not performed before the first");
  k.fill(c, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [1, 2], "both, in the order written, each once");
  // What follows a waiting statement is still checked: the refutation is found before any effect.
  said.length = 0;
  const d = k.cell();
  const bad = k.evaluate(call(kp("then"), call(say, d), call(kp("then"), call(kp("claim"), call(isZero, byte(k, 3))), call(say, byte(k, 4)))));
  assert.equal(bad.refuted, true);
  assert.deepEqual(said, []);
});

test("bits are told apart, joined, measured and taken apart, and given no other meaning", () => {
  const { k, call, kp } = setup();
  const run = (name: string, ...args: Value[]) => k.evaluate(call(kp(name), ...args));
  const big = (v: Value) => k.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  const [t, f] = [truth(k, true), truth(k, false)];
  const ab = k.bits(Uint8Array.of(0x61, 0x62));
  assert.deepEqual(k.bitsOf(run("same", ab, k.bits(Uint8Array.of(0x61, 0x62))).value), k.bitsOf(t));
  assert.deepEqual(k.bitsOf(run("same", ab, k.bits(Uint8Array.of(0x61, 0x63))).value), k.bitsOf(f));
  assert.deepEqual(k.bitsOf(run("same", t, k.bits(Uint8Array.of(1))).value), k.bitsOf(f), "one bit and eight bits differ, whatever the byte");
  assert.deepEqual(k.bitsOf(run("same", k.bits(Uint8Array.of(0xff), 1), t).value), k.bitsOf(t), "the bits before the last bitLength are ignored");
  assert.deepEqual(k.bitsOf(run("same", t, k.bits(Uint8Array.of(0x80))).value), k.bitsOf(f), "a value is not the same as a longer one that begins with it");
  assert.deepEqual(k.bitsOf(run("same", k.symbolData("m.a"), k.symbolData("m.a")).value), k.bitsOf(t));
  assert.deepEqual(k.bitsOf(run("same", k.symbolData("m.a"), k.symbolData("m.b")).value), k.bitsOf(f));
  assert.equal(run("same", k.structure([]), k.structure([])).refuted, true, "structures are not compared");
  assert.equal(run("same", ab, k.symbolData("m.a")).refuted, true);
  // join, length, slice
  const joined = run("join", ab, k.bits(Uint8Array.of(0x63))).value;
  assert.deepEqual([...k.bitsOf(joined).bytes], [0x61, 0x62, 0x63]);
  const odd = run("join", t, run("join", f, t).value).value; // the three bits 1 0 1
  assert.deepEqual(k.bitsOf(odd), { bytes: Uint8Array.of(0b101), bitLength: 3 });
  assert.equal(big(run("length", odd).value), 3);
  assert.equal(k.bitsOf(run("length", ab).value).bitLength, 64);
  assert.equal(big(run("length", ab).value), 16);
  const part = run("slice", joined, byte(k, 8), byte(k, 8)).value;
  assert.deepEqual([...k.bitsOf(part).bytes], [0x62]);
  assert.deepEqual(k.bitsOf(run("slice", odd, byte(k, 1), byte(k, 2)).value), { bytes: Uint8Array.of(0b01), bitLength: 2 });
  assert.equal(run("slice", ab, byte(k, 9), byte(k, 8)).refuted, true, "outside the value");
  assert.equal(run("join", ab, k.structure([])).refuted, true);
  // Unknown stays a residual, and is done when the value arrives.
  const c = k.cell();
  const waits = k.evaluate(call(kp("join"), ab, c));
  assert.equal(k.kind(waits.value), "expression");
  k.fill(c, k.bits(Uint8Array.of(0x64)), { hold: true });
  k.advance();
  assert.deepEqual([...k.bitsOf(k.current(waits.value)).bytes], [0x61, 0x62, 0x64]);
});

test("a structure is read by key, by place and by its number of entries", () => {
  const { k, call, kp } = setup();
  const run = (name: string, ...args: Value[]) => k.evaluate(call(kp(name), ...args));
  const big = (v: Value) => k.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  const [a, b] = [k.symbolData("m.a"), k.symbolData("m.b")];
  const s = k.structure([[k.symbol("m.a"), byte(k, 1)], [k.symbol("m.b"), byte(k, 2)], [null, byte(k, 3)]]);
  assert.equal(num(k, run("get", s, b).value), 2);
  assert.equal(num(k, run("get", s, byte(k, 0)).value), 1, "a keyed entry also has a place");
  assert.equal(num(k, run("get", s, byte(k, 2)).value), 3);
  assert.equal(big(run("count", s).value), 3);
  assert.equal(run("get", s, k.symbolData("m.c")).refuted, true, "no such key");
  assert.equal(run("get", s, byte(k, 3)).refuted, true, "no such place");
  assert.equal(run("get", byte(k, 1), a).refuted, true, "not a structure");
  assert.equal(run("count", byte(k, 1)).refuted, true);
  // A structure is complete in shape while an entry waits: the other entries can be read.
  const c = k.cell();
  const partly = k.structure([[k.symbol("m.a"), c], [k.symbol("m.b"), byte(k, 2)]]);
  assert.equal(num(k, k.evaluate(call(kp("get"), partly, b)).value), 2);
  assert.equal(big(k.evaluate(call(kp("count"), partly)).value), 2);
  const waiting = k.evaluate(call(kp("get"), partly, a));
  k.fill(c, byte(k, 7), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(waiting.value)), 7);
});

test("a primitive function applied outside its domain refuses, and that is a refutation", () => {
  const { k, call } = setup();
  const div = k.primitiveFunction({ purity: "pure", hash: hash(40), name: "div", arity: 2, run: (args, c) => {
    const [x, y] = args.map((v) => c.bitsOf(v).bytes[0]);
    if (y === 0) throw new Refusal("division by zero");
    return c.bits(Uint8Array.of(Math.trunc(x / y)));
  } });
  assert.equal(num(k, k.evaluate(call(div, byte(k, 7), byte(k, 2))).value), 3);
  const bad = k.evaluate(call(div, byte(k, 7), byte(k, 0)));
  assert.equal(bad.refuted, true);
  assert.equal(k.reasonOf(bad.value), "division by zero");
  const broken = k.primitiveFunction({ purity: "pure", hash: hash(41), name: "broken", arity: 0, run: () => { throw new Error("a bug in the host code"); } });
  assert.throws(() => k.evaluate(call(broken)), /a bug in the host code/, "any other error is the primitive's fault and is not caught");
});

test("a block of bindings: each may use any other and itself, so a recursive function is one value", () => {
  const { k, add, mul, dec, isZero, call, kp } = setup();
  const [fact, n, even, odd, base] = ["t.fact", "t.n", "t.even", "t.odd", "t.base"].map((x) => k.symbol(x));
  const x = k.param("x");
  // fact(x) = if isZero(x) then base else mul(x, fact(dec(x))), with base bound after its use.
  const factFn = k.composedFunction([x], call(kp("if"), call(isZero, x), base, call(mul, x, call(fact, call(dec, x)))));
  const block = call(kp("block"), k.structure([[fact, factFn], [base, call(add, byte(k, 0), byte(k, 1))], [n, byte(k, 5)]]), call(fact, n));
  assert.equal(num(k, k.evaluate(block).value), 120);
  // Two functions that call each other.
  const y = k.param("y");
  const evenFn = k.composedFunction([y], call(kp("if"), call(isZero, y), truth(k, true), call(odd, call(dec, y))));
  const oddFn = k.composedFunction([y], call(kp("if"), call(isZero, y), truth(k, false), call(even, call(dec, y))));
  const both = (m: number) => k.evaluate(call(kp("block"), k.structure([[even, evenFn], [odd, oddFn]]), call(even, byte(k, m))));
  assert.deepEqual(k.bitsOf(both(6).value), k.bitsOf(truth(k, true)));
  assert.deepEqual(k.bitsOf(both(7).value), k.bitsOf(truth(k, false)));
  // The function is one value: what the name gives inside is what it gives outside.
  const same = whole(k, call(kp("block"), k.structure([[fact, factFn], [base, byte(k, 1)]]), k.structure([[null, fact], [null, fact]])));
  const [first, second] = k.entriesOf(same.value).map(([, v]) => k.current(v));
  assert.equal(first, second);
  assert.equal(k.kind(first), "composed-function");
});

test("a block of bindings: a value is evaluated when needed, at most once, and a name is the innermost block's", () => {
  const { k, add, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const [a, b, unused] = ["t.a", "t.b", "t.unused"].map((x) => k.symbol(x));
  // a is used twice and said once; unused is never said; the body's statement comes first.
  const body = call(kp("then"), call(say, byte(k, 9)), call(add, a, a));
  const r = k.evaluate(call(kp("block"), k.structure([[a, call(say, byte(k, 1))], [unused, call(say, byte(k, 2))]]), body));
  assert.equal(num(k, r.value), 2);
  assert.deepEqual(said, [9, 1]);
  // Binding at a place: the block binds the name, and a sequence needs it there.
  said.length = 0;
  const atPlace = call(kp("block"), k.structure([[a, call(say, byte(k, 1))]]), call(kp("then"), a, call(kp("then"), call(say, byte(k, 9)), a)));
  assert.equal(num(k, k.evaluate(atPlace).value), 1);
  assert.deepEqual(said, [1, 9]);
  // An inner block binds the name again; the outer binding is untouched, and reaches inner code that does not rebind it.
  const nested = call(kp("block"), k.structure([[a, byte(k, 1)], [b, byte(k, 10)]]),
    k.structure([[null, call(kp("block"), k.structure([[a, byte(k, 2)]]), call(add, a, b))], [null, a]]));
  assert.deepEqual(k.entriesOf(whole(k, nested).value).map(([, v]) => num(k, v)), [12, 1]);
  // A block written inside a function, and one handed on as an argument, keep their own names.
  const p = k.param("p");
  const inFn = k.composedFunction([p], call(kp("block"), k.structure([[a, call(add, p, byte(k, 1))]]), call(add, a, a)));
  assert.equal(num(k, k.evaluate(call(inFn, byte(k, 4))).value), 10);
  const id = k.composedFunction([p], p);
  assert.equal(num(k, k.evaluate(call(id, call(kp("block"), k.structure([[a, byte(k, 6)]]), a))).value), 6);
  // A binding that waits is taken up again, and its effect is not repeated.
  said.length = 0;
  const c = k.cell();
  const waits = k.evaluate(call(kp("block"), k.structure([[a, call(add, call(say, byte(k, 3)), c)]]), call(add, a, a)));
  k.fill(c, byte(k, 4), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(waits.value)), 14);
  assert.deepEqual(said, [3]);
  // Malformed blocks are refutations.
  assert.equal(k.evaluate(call(kp("block"), k.structure([[a, byte(k, 1)], [a, byte(k, 2)]]), a)).refuted, true, "a name bound twice");
  assert.equal(k.evaluate(call(kp("block"), k.structure([[null, byte(k, 1)]]), byte(k, 0))).refuted, true, "a binding with no name");
});

test("ahead of what is done, a call with the same information is not opened again", () => {
  const { k, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), c.structure([])) });
  const loop = k.symbol("t.loop");
  const x = k.param("x");
  // loop(x) = then(say(x), loop(x)): a program that prints for ever.
  const loopFn = k.composedFunction([x], call(kp("then"), call(say, x), call(loop, x)));
  const c = k.cell();
  // Its first statement waits, so the rest is evaluated ahead. It ends, with the inner call left in the residual.
  const r = k.evaluate(call(kp("block"), k.structure([[loop, loopFn]]), call(loop, c)), { steps: 500 });
  assert.equal(r.ended, "complete");
  assert.equal(r.refuted, false);
  assert.deepEqual(said, []);
  // With the value known and the effect performed, the same program runs to its budget: nothing is ahead.
  const run = k.evaluate(call(kp("block"), k.structure([[loop, loopFn]]), call(loop, byte(k, 1))), { steps: 200 });
  assert.equal(run.ended, "limit");
  assert.ok(said.length > 10 && said.every((n) => n === 1));
});

// Effects are not ordered unless need or `then` orders them, so that independent effects
// run at once: the second effect is performed while the first waits.
test("entries and arguments are started in order and none waits for one before it", () => {
  const { k, add, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  // A structure handed to a primitive function, whose first entry waits on a cell.
  const size = k.primitiveFunction({ purity: "pure", hash: hash(51), name: "size", arity: 1, run: (a, x) => x.bits(Uint8Array.of(x.entriesOf(a[0]).length)) });
  const c = k.cell();
  const waits = k.evaluate(call(size, k.structure([[null, call(say, c)], [null, call(say, byte(k, 2))]])));
  assert.equal(waits.ended, "complete", "a value that waits is not a limit and not a refutation");
  assert.equal(waits.refuted, false);
  assert.equal(k.waiting().length, 1, "the caller is told what it waits on");
  assert.deepEqual(said, [2], "the second entry's effect does not wait for the first's");
  k.fill(c, byte(k, 1), { hold: true });
  k.advance();
  assert.deepEqual(said, [2, 1], "each is performed once");
  assert.equal(num(k, k.current(waits.value)), 2);
  // The arguments of a primitive function, the same way.
  said.length = 0;
  const d = k.cell();
  const sum = k.evaluate(call(add, call(say, d), call(say, byte(k, 4))));
  assert.deepEqual(said, [4]);
  k.fill(d, byte(k, 3), { hold: true });
  k.advance();
  assert.deepEqual(said, [4, 3]);
  assert.equal(num(k, k.current(sum.value)), 7);
  // With nothing late, the order is the order written, every time.
  said.length = 0;
  k.evaluate(call(add, call(say, byte(k, 5)), call(say, byte(k, 6))));
  assert.deepEqual(said, [5, 6]);
  // `then` is what makes the second wait.
  said.length = 0;
  const e = k.cell();
  k.evaluate(call(kp("then"), call(say, e), call(say, byte(k, 8))));
  assert.deepEqual(said, []);
  k.fill(e, byte(k, 7), { hold: true });
  k.advance();
  assert.deepEqual(said, [7, 8]);
});

test("a description made by code is read in full when it is built", () => {
  const { k, add, call, kp } = setup();
  const x = k.param("x");
  const f = k.composedFunction([x], call(add, x, byte(k, 1)));
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), f)).value;
  // The same description, put together entry by entry: each entry is an expression until it is read.
  // A description's entries are keyed, so each piece keeps its key.
  const pieces = k.structure(k.entriesOf(d).map(([key], i) => [key, call(kp("get"), d, byte(k, i))] as const));
  const built = k.evaluate(call(kp("build"), pieces, k.structure([])));
  assert.equal(built.refuted, false);
  assert.equal(num(k, k.evaluate(call(built.value, byte(k, 6))).value), 7);
});

test("a branch gets more knowledge as an argument: it is a function of the name its condition tested", () => {
  // What a language's `if` form builds for:  if isZero(x) then use(x) else use(x)
  // where `use` wants to know which branch it is in. Nothing is rebound: the
  // branch is a function of x, and the form applies it to x and the fact.
  const { k, isZero, call, kp } = setup();
  const tag = (fact: number) => k.primitiveFunction({ purity: "pure", hash: hash(20 + fact), name: `withFact${fact}`, arity: 1, run: (a, c) => c.structure([[null, a[0]], [null, c.bits(Uint8Array.of(fact))]]) });
  const [knownZero, knownNonZero] = [tag(1), tag(2)];
  const [x, v, thenFn, elseFn] = ["x", "v", "then", "else"].map((n) => k.param(n));
  const refiningIf = k.composedFunction([x, thenFn, elseFn], call(kp("if"), call(isZero, x), call(thenFn, call(knownZero, x)), call(elseFn, call(knownNonZero, x))));
  const use = k.composedFunction([v], v);
  const fact = (n: number) => num(k, k.entriesOf(k.evaluate(call(refiningIf, byte(k, n), use, use)).value)[1][1]);
  assert.equal(fact(0), 1, "the then-branch was handed x with the fact that it is zero");
  assert.equal(fact(7), 2, "the else-branch was handed x with the fact that it is not");
});

test("a claim is decided, refuted or left waiting, and only the kernel records which", () => {
  const { k, isZero, call, kp } = setup();
  const ok = k.evaluate(call(kp("claim"), call(isZero, byte(k, 0))));
  assert.equal(k.outcomeOf(ok.value), "decided");
  assert.equal(ok.refuted, false);
  const bad = k.evaluate(call(kp("claim"), call(isZero, byte(k, 3))));
  assert.equal(bad.refuted, true);
  assert.equal(k.outcomeOf(bad.value), "refuted");
  const c = k.cell();
  const later = k.evaluate(call(kp("claim"), call(isZero, c)));
  assert.equal(k.outcomeOf(later.value), "undecided");
  k.fill(c, byte(k, 1), { hold: true });
  const advanced = k.advance();
  assert.equal(advanced.refuted.length, 1, "the advance reports the refutation");
  assert.equal(k.outcomeOf(k.current(later.value)), "refuted");
  assert.equal(k.outcomeOf(byte(k, 1)), undefined);
});

test("a refutation marks everything computed from it", () => {
  const { k, add, isZero, call, kp } = setup();
  const x = k.param("x");
  const f = k.composedFunction([x], call(add, x, byte(k, 1)));
  const wrong = k.structure([[null, call(f, call(kp("claim"), call(isZero, byte(k, 1))))]]);
  const r = whole(k, wrong);
  assert.equal(r.refuted, true);
  assert.match(k.reasonOf(r.value) ?? "", /claim that is not true/);
  // A refutation stays where it arose: an entry nothing reads refutes nothing.
  assert.equal(k.evaluate(wrong).refuted, false);
});

test("a call on something that is not a function, or with the wrong number of arguments, is a refutation", () => {
  const { k, add, call } = setup();
  const r = k.evaluate(call(byte(k, 1), byte(k, 2)));
  assert.equal(r.refuted, true);
  assert.match(k.reasonOf(r.value) ?? "", /not a function/);
  assert.equal(k.evaluate(call(add, byte(k, 1))).refuted, true);
  assert.equal(k.evaluate(call(k.composedFunction([], byte(k, 1)), byte(k, 2))).refuted, true);
});

test("there is no quotation: a symbol that is data comes from a primitive or a cell, and a symbol in an expression is a name", () => {
  const { k, call } = setup();
  assert.throws(() => k.kernelPrimitive("quote"), InterfaceError);
  const give = k.primitiveFunction({ purity: "pure", hash: hash(9), name: "aSymbol", arity: 0, run: (_a, c) => c.symbol("m.data") });
  const x = k.param("x");
  const id = k.composedFunction([x], x);
  const r = k.evaluate(call(id, call(give)));
  assert.equal(k.kind(r.value), "symbol");
  assert.equal(k.symbolName(r.value), "m.data");
  assert.deepEqual(k.waiting(), [], "a symbol that is data waits on nothing, however far it is handed on");
});

test("a step budget ends an evaluation the same way every time", () => {
  const { k, dec, isZero, call, kp } = setup();
  const n = k.param("n");
  const down = k.symbol("m.down");
  const program = within(k, [[down, k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 0), call(down, call(dec, n))))]], call(down, byte(k, 50)));
  const full = k.evaluate(program);
  assert.equal(full.ended, "complete");
  const cut1 = k.evaluate(program, { steps: 40 });
  const cut2 = k.evaluate(program, { steps: 40 });
  assert.deepEqual([cut1.ended, cut1.steps, cut1.refuted], ["limit", 40, false]);
  assert.equal(cut2.steps, cut1.steps);
  assert.equal(k.evaluate(program, { steps: full.steps }).ended, "complete");
});

test("a recursion that never ends is ended by the budget, and is not a fault", () => {
  const { k, call } = setup();
  const loop = k.symbol("m.loop");
  const n = k.param("n");
  const program = within(k, [[loop, k.composedFunction([n], call(loop, n))]], call(loop, byte(k, 1)));
  assert.equal(k.evaluate(program, { steps: 500 }).ended, "limit");
  // "A loop written as a recursion runs in constant space": this one goes round as long as
  // its budget lasts, and with no budget it would not end. A hundred thousand turns here.
  const long = k.evaluate(program, { steps: 100_000 });
  assert.equal(long.ended, "limit");
  assert.equal(long.steps, 100_000, "every step of the budget was a turn of the loop");
});

test("an effect is performed once, when its arguments are known", () => {
  const { k, add, call } = setup();
  const lines: number[] = [];
  const write = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (lines.push(c.bitsOf(a[0]).bytes[0]), c.structure([])) });
  const c = k.cell();
  k.evaluate(call(write, call(add, c, byte(k, 1))));
  assert.deepEqual(lines, []);
  k.fill(c, byte(k, 6), { hold: true });
  k.advance();
  k.fill(k.cell(), byte(k, 0), { hold: true });
  k.advance();
  assert.deepEqual(lines, [7], "performed once, and not again by a later advance");
});

test("a capability's answer that takes time comes back through a cell", () => {
  const { k, add, call } = setup();
  let pending: ReturnType<Kernel["cell"]> | undefined;
  const ask = k.primitiveFunction({ purity: "effectful", capability: "timer", part: "wait", arity: 0, run: (_a, c) => (pending = c.cell()) });
  const r = k.evaluate(call(add, call(ask), byte(k, 1)));
  assert.equal(k.waiting().length, 1);
  assert.equal(k.waiting()[0], pending);
  k.fill(pending!, byte(k, 9), { hold: true });
  k.advance();
  assert.equal(num(k, k.current(r.value)), 10);
});

test("a saved program loads as a module function and is instantiated by a call", () => {
  const { k, add, call } = setup();
  const program: SavedProgram = {
    format: "allegro-saved-program",
    version: 1,
    needs: [{ hash: hash(1), name: "add" }],
    nodes: [
      { k: "param", name: "n" },
      { k: "primitive", hash: hash(1) },
      { k: "bits", hex: "02", bits: 8 },
      { k: "expression", fn: 1, args: [0, 2] },
      { k: "function", params: [0], body: 3 },
    ],
    module: 4,
    declares: [{ param: 0, role: "input", name: "n" }],
  };
  const moduleFn = load(k, program, new Map([[hash(1), add]]));
  assert.equal(k.kind(moduleFn), "composed-function");
  assert.equal(num(k, k.evaluate(call(moduleFn, byte(k, 40))).value), 42);
});

test("milestone 2, the kernel's half: the launcher runs a saved program that prints through a capability", async () => {
  const fixture = fileURLToPath(new URL("../launch/fixtures/hello.json", import.meta.url));
  const outcome = await launch({
    createKernel,
    program: JSON.parse(readFileSync(fixture, "utf8")),
    configuration: { ceiling: ["output"], steps: 1000 },
    target: { capabilities: [output] },
  });
  assert.deepEqual(outcome.lines, ["hello, world"]);
  assert.equal(outcome.end.kind, "completed");
});

test("with an empty ceiling the launcher refuses the same program, and the kernel evaluates nothing", async () => {
  const fixture = fileURLToPath(new URL("../launch/fixtures/hello.json", import.meta.url));
  const outcome = await launch({
    createKernel,
    program: JSON.parse(readFileSync(fixture, "utf8")),
    configuration: { ceiling: [] },
    target: { capabilities: [output] },
  });
  assert.equal(outcome.end.kind, "refused");
  assert.deepEqual(outcome.lines, []);
});
