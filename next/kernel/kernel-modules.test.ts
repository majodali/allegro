// Tests of the kernel through its interface: modules, keys, what a
// result rests on, and restoring.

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
import { byte, form, hash, num, setup, text, truth, within } from "./kernel-testing.js";

// ---- The second version: modules, keys, what a result rests on, restore ----

test("a module's identity is its content: the same in every kernel, whatever its parameters are called", () => {
  const make = (names: [string, string]) => {
    const { k, add, call } = setup();
    const [key, n] = [k.param(names[0]), k.param(names[1])];
    const m = k.module(k.composedFunction([key, n], k.structure([[null, key], [null, call(add, n, byte(k, 1))]])), 1);
    return { k, m, id: k.moduleOf(m) as string };
  };
  const a = make(["key", "n"]);
  const b = make(["k2", "input"]);
  assert.match(a.id, /^sha256:[0-9a-f]{64}$/);
  assert.equal(a.id, b.id);
  const other = setup();
  const [key, n] = [other.k.param("key"), other.k.param("n")];
  const changed = other.k.module(other.k.composedFunction([key, n], other.k.structure([[null, key], [null, other.call(other.add, n, byte(other.k, 2))]])), 1);
  assert.notEqual(other.k.moduleOf(changed), a.id, "other content, other identity, other keys");
  assert.equal(a.k.composedFunctionOf(a.m).params.length, 1, "the key slot is no longer a parameter");
});

test("a module's keys are made from its identity, one for each slot", () => {
  const { k, call } = setup();
  const [k0, k1] = [k.param("k0"), k.param("k1")];
  const m = k.module(k.composedFunction([k0, k1], k.structure([[null, k0], [null, k1]])), 2);
  const made = k.entriesOf(k.evaluate(call(m)).value).map(([, v]) => v);
  assert.deepEqual(made.map((v) => k.kind(v)), ["structure", "structure"], "a key is a structure the kernel marks, not a kind of its own");
  assert.deepEqual(made.map((v) => k.isKey(v)), [true, true]);
  const lookalike = k.structure(k.entriesOf(made[0]).map(([key, v]) => [key, v] as const));
  assert.equal(k.isKey(lookalike), false, "the same entries, and no mark");
  assert.throws(() => k.keyOf(lookalike), /not a key/);
  assert.equal(new TextDecoder().decode(k.bitsOf(k.entriesOf(made[0])[0][1]).bytes), k.moduleOf(m), "its entries say which module");
  assert.deepEqual(made.map((v) => k.keyOf(v).slot), [0, 1]);
  assert.equal(k.keyOf(made[0]).module, k.moduleOf(m));
  assert.notEqual(made[0], made[1]);
  const again = k.entriesOf(k.evaluate(call(k.module(k.composedFunction([k0, k1], k.structure([[null, k0], [null, k1]])), 2))).value);
  assert.equal(again[0][1], made[0], "the same module gives the same key, not a new one");
  assert.throws(() => k.keyOf(byte(k, 1)), InterfaceError);
  assert.equal(k.moduleOf(k.composedFunction([], byte(k, 1))), undefined);
});

test("a module must be closed: no cell, no stray parameter, no effectful primitive", () => {
  const { k, call } = setup();
  const p = k.param("p");
  const write = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (_a, c) => c.structure([]) });
  assert.throws(() => k.module(k.composedFunction([p], k.cell()), 0), /not closed/);
  assert.throws(() => k.module(k.composedFunction([], p), 0), /belongs to no function/);
  assert.throws(() => k.module(k.composedFunction([p], call(write, p)), 0), /capability reaches a module as an argument/);
  assert.throws(() => k.module(k.composedFunction([p], p), 2), /does not fit/);
  assert.throws(() => k.module(byte(k, 1), 0), /not a composed function/);
});

test("a decided claim says what it rests on, and the word stays \"decided\"", () => {
  const { k, add, isZero, call, kp } = setup();
  const r = k.evaluate(call(kp("claim"), call(isZero, call(add, byte(k, 0), byte(k, 0)))));
  assert.equal(k.outcomeOf(r.value), "decided");
  assert.deepEqual(k.restsOn(r.value).map((x) => (x.kind === "primitive" ? x.name : x.kind)), ["kernel", "add", "isZero"], "in the order they ran");
  const plain = k.evaluate(call(kp("claim"), truth(k, true)));
  assert.deepEqual(k.restsOn(plain.value), [{ kind: "kernel", variant: k.variant }]);
  assert.deepEqual(k.restsOn(byte(k, 1)), []);
});

test("a claim on a capability's answer is decided about that answer, and names the capability", () => {
  const { k, isZero, call, kp } = setup();
  let pending: Value | undefined;
  const ask = k.primitiveFunction({ purity: "effectful", capability: "http", part: "get", arity: 0, run: (_a, c) => (pending = c.cell()) });
  const r = k.evaluate(call(kp("claim"), call(isZero, call(ask))));
  assert.equal(k.outcomeOf(r.value), "undecided");
  k.fill(pending as ReturnType<Kernel["cell"]>, byte(k, 0), { hold: true });
  k.advance();
  const now = k.current(r.value);
  assert.equal(k.outcomeOf(now), "decided");
  assert.ok(k.restsOn(now).some((x) => x.kind === "capability" && x.capability === "http" && x.part === "get"));
});

test("what a binding's value rested on is kept with it", () => {
  const { k, isZero, call, kp } = setup();
  const z = k.symbol("m.z");
  // The binding is needed twice and evaluated once; the claim on its second use still rests on what it used.
  const r = k.evaluate(within(k, [[z, call(isZero, byte(k, 0))]], call(kp("then"), z, call(kp("claim"), z))));
  assert.ok(k.restsOn(r.value).some((x) => x.kind === "primitive" && x.name === "isZero"), "though the binding was not evaluated again");
});

test("restore records an outcome under a builder's name, only where the kernel's own key matches", () => {
  const build = () => {
    const s = setup();
    const n = s.k.param("n");
    // The claim has nothing unknown under it: it is false, whatever the function is called with.
    const claim = s.call(s.kp("claim"), s.call(s.isZero, byte(s.k, 5)));
    const fn = s.k.composedFunction([n], claim);
    return { ...s, n, claim, fn };
  };
  const { k, isZero, call, kp, n, claim, fn } = build();
  const grounds: Rest[] = [{ kind: "primitive", hash: hash(4), name: "isZero" }];
  const key = k.claimKey(claim, fn, grounds);
  assert.match(key, /^sha256:[0-9a-f]{64}$/);
  const elsewhere = build();
  assert.equal(elsewhere.k.claimKey(elsewhere.claim, elsewhere.fn, grounds), key, "the same key in every kernel");

  assert.equal(k.evaluate(call(fn, byte(k, 5))).refuted, true, "not restored: 5 is not zero");
  k.restore(claim, fn, "team-build", grounds, key);
  const r = k.evaluate(call(fn, byte(k, 5)));
  assert.equal(k.outcomeOf(r.value), "decided");
  assert.deepEqual(k.restsOn(r.value), [{ kind: "builder", builder: "team-build" }, ...grounds]);
  const outer = k.evaluate(call(kp("claim"), call(fn, byte(k, 5))));
  assert.ok(k.restsOn(outer.value).some((x) => x.kind === "builder"), "what rests on a restored outcome names the builder too");

  // The key ties the outcome to this claim, in this function, on these grounds.
  const other = call(kp("claim"), call(isZero, n));
  const fn2 = k.composedFunction([n], k.structure([[null, other]]));
  assert.notEqual(k.claimKey(other, fn2, grounds), key, "the same claim in another function");
  assert.notEqual(k.claimKey(claim, fn, []), key, "the same claim on other grounds");
  assert.throws(() => k.restore(other, fn2, "team-build", grounds, key), /does not match/);
  assert.throws(() => k.restore(claim, fn, "team-build", [], key), /does not match/);
  assert.throws(() => k.restore(claim, fn, "", grounds, key), /under a builder's name/);
  assert.throws(() => k.restore(claim, fn, "b", [{ kind: "capability", capability: "http", part: "get" }], key), /never stored/);
  assert.throws(() => k.claimKey(call(isZero, byte(k, 0)), fn, []), /claim primitive/);
  assert.throws(() => k.claimKey(other, fn, []), /not inside that function/);

  // Only a claim with nothing unknown under it is restored. A claim over a parameter has one
  // outcome for each call, and a stored one would hold for every value.
  const keyOther = k.claimKey(other, fn2, grounds);
  assert.throws(() => k.restore(other, fn2, "team-build", grounds, keyOther), /depends on the parameter n/);
  // A claim over an input is refused the same way; one over an import is not, since the
  // module's identity fixes what the import is.
  const [inp, lib] = [k.param("input"), k.param("lib")];
  const overInput = call(kp("claim"), call(isZero, inp));
  const overImport = call(kp("claim"), call(isZero, call(kp("get"), lib, byte(k, 0))));
  const m = k.composedFunction([inp, lib], k.structure([[null, overInput], [null, overImport]]));
  const declares = [{ role: "input", name: "n" }, { role: "module", name: "lib", identity: hash(77) }] as const;
  assert.throws(() => k.restore(overInput, m, "team-build", grounds, k.claimKey(overInput, m, grounds, declares), declares), /depends on the parameter input/);
  assert.doesNotThrow(() => k.restore(overImport, m, "team-build", grounds, k.claimKey(overImport, m, grounds, declares), declares));
  // The key covers what the module declares: the same claim in the same code, declared otherwise, has another key.
  const otherwise = [{ role: "input", name: "n" }, { role: "module", name: "lib", identity: hash(78) }] as const;
  assert.notEqual(k.claimKey(overImport, m, grounds, otherwise), k.claimKey(overImport, m, grounds, declares));
});

test("isCell tells a cell from other values, and only a cell waits", () => {
  const { k, add, call } = setup();
  const c = k.cell();
  assert.equal(k.isCell(c), true);
  assert.equal(k.isCell(byte(k, 1)), false);
  k.evaluate(call(add, c, byte(k, 1)));
  assert.deepEqual(k.waiting().map((w) => k.isCell(w)), [true]);
});

test("a module's identity covers what it declares, and through its imports what it depends on", () => {
  const { k } = setup();
  const make = (declares: Parameters<typeof k.module>[2]) => {
    const [key, dep] = [k.param("key"), k.param("dep")];
    return k.module(k.composedFunction([key, dep], k.structure([[null, key]])), 1, declares);
  };
  const asImport = make([{ role: "module", name: "solver", identity: hash(60) }]);
  const again = make([{ role: "module", name: "solver", identity: hash(60) }]);
  const otherModule = make([{ role: "module", name: "solver", identity: hash(61) }]);
  const asCapability = make([{ role: "capability", name: "sink" }]);
  assert.equal(k.moduleOf(asImport), k.moduleOf(again), "the same code declared the same way is the same module");
  assert.notEqual(k.moduleOf(asImport), k.moduleOf(otherModule), "the same code importing another module is another module");
  assert.notEqual(k.moduleOf(asImport), k.moduleOf(asCapability), "the same code with its parameter declared otherwise is another module");
  // Its keys follow its identity.
  const keyOfInstance = (m: Value, arg: Value) => k.keyOf(k.entriesOf(k.evaluate(k.expression(m, [arg])).value)[0][1]);
  const sink = k.primitiveFunction({ purity: "effectful", capability: "sink", part: "write", arity: 1, run: (a) => a[0] });
  const other = k.primitiveFunction({ purity: "effectful", capability: "sink", part: "other", arity: 1, run: (a) => a[0] });
  // Two instances that differ only in the capability they were handed have the same key.
  assert.deepEqual(keyOfInstance(asCapability, sink), keyOfInstance(asCapability, other));
  assert.equal(keyOfInstance(asCapability, sink).module, k.moduleOf(asCapability));
  assert.throws(() => make([{ role: "capability", name: "sink", identity: hash(60) }]), /only a module is declared with an identity/);
  assert.throws(() => make([]), /not one declaration for each parameter/);
});

test("an import is supplied by the kernel, by identity, and instantiated by the module that imports it", () => {
  const { k, add, call, kp } = setup();
  const f = k.symbol("lib.f");
  const library = (n: number) => k.module(k.composedFunction([], k.structure([[f, byte(k, n)]])), 0, []);
  const lib = library(1);
  const idLib = k.moduleOf(lib) as string;
  const p = k.param("lib");
  // user(lib) => get(lib(), `f) + 10: the import is the library's module function, called in the body.
  const body = call(add, call(kp("get"), call(p), k.symbolData("lib.f")), byte(k, 10));
  const user = k.module(k.composedFunction([p], body), 0, [{ role: "module", name: "lib", identity: idLib }]);
  // Nobody passes the import: the module is called with its capabilities and inputs only, here none.
  assert.equal(num(k, k.evaluate(call(user)).value), 11);
  // Passing one is one argument too many, whatever it is.
  assert.match(k.reasonOf(k.evaluate(call(user, library(2))).value) ?? "", /was given 1 argument/);
  // A module that imports one not made in this kernel is refuted when it is called.
  const missing = k.module(k.composedFunction([p], call(p)), 0, [{ role: "module", name: "lib", identity: hash(99) }]);
  assert.match(k.reasonOf(k.evaluate(call(missing)).value) ?? "", /the module lib, which it imports, is not loaded/);
  // An import declared with no identity can never be supplied.
  const loose = k.module(k.composedFunction([p], call(p)), 0, [{ role: "module", name: "lib" }]);
  assert.equal(k.evaluate(call(loose)).refuted, true);
});

test("a module's statements happen when it is instantiated: when first needed, and once for the same arguments", () => {
  const { k, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const quiet = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(100 + c.bitsOf(a[0]).bytes[0]), a[0]) });
  const f = k.symbol("lib.f");
  // library(out) => then(out(7), {f: 1}): it says 7 when it is instantiated.
  const out = k.param("out");
  const library = k.module(k.composedFunction([out], call(kp("then"), call(out, byte(k, 7)), k.structure([[f, byte(k, 1)]]))), 0, [{ role: "capability", name: "output" }]);
  const idLib = k.moduleOf(library) as string;
  const [lib, o, other] = [k.param("lib"), k.param("out"), k.param("other")];
  const [first, second, third] = ["t.first", "t.second", "t.third"].map((n) => k.symbol(n));
  const read = (name: Value) => call(kp("get"), name, k.symbolData("lib.f"));
  // user(lib, out, other): three imports of the library, two with the same capability, and a statement of its own first.
  const user = k.module(k.composedFunction([lib, o, other], call(kp("block"),
    k.structure([[first, call(lib, o)], [second, call(lib, o)], [third, call(lib, other)]]),
    call(kp("then"), call(o, byte(k, 1)), call(kp("then"), read(first), call(kp("then"), read(second), call(kp("then"), call(o, byte(k, 2)), read(third))))))),
    0, [{ role: "module", name: "lib", identity: idLib }, { role: "capability", name: "output" }, { role: "capability", name: "other" }]);
  const r = k.evaluate(call(user, say, quiet));
  assert.equal(num(k, r.value), 1);
  assert.deepEqual(said, [1, 7, 2, 107], "the library's statement happens when the import is first needed, once for the same capability, and again for another");
  // An import nothing needs is never instantiated.
  said.length = 0;
  const idle = k.module(k.composedFunction([lib, o], call(kp("block"), k.structure([[first, call(lib, o)]]), call(o, byte(k, 3)))), 0,
    [{ role: "module", name: "lib", identity: idLib }, { role: "capability", name: "output" }]);
  k.evaluate(call(idle, say));
  assert.deepEqual(said, [3]);
});

test("an assumption is recorded as assumed, with the module that made it, and is never evaluated", () => {
  const { k, isZero, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  // module(out) => then(assume(isZero(out(5))), out(1)): the assumed claim would write 5 and is false.
  const out = k.param("out");
  const written = call(kp("assume"), call(isZero, call(out, byte(k, 5))));
  const m = k.module(k.composedFunction([out], k.structure([[null, written], [null, call(out, byte(k, 1))]])), 0, [{ role: "capability", name: "output" }]);
  const [assumed, after] = k.entriesOf(k.evaluate(call(m, say)).value).map(([, v]) => k.evaluate(v).value);
  assert.equal(k.outcomeOf(assumed), "assumed");
  // The record also names the assumption itself, as written.
  assert.deepEqual(k.restsOn(assumed), [{ kind: "assumption", by: k.moduleOf(m), at: written }], "the record names the module, from the mark on its code, and the assumption as written");
  assert.deepEqual(said, [1], "what was assumed was not evaluated; what follows goes ahead");
  assert.equal(num(k, after), 1);
  // A claim that rests on an assumption is no stronger than assumed.
  const resting = k.evaluate(call(kp("claim"), call(kp("assume"), call(isZero, byte(k, 0)))));
  assert.equal(k.outcomeOf(resting.value), "assumed");
  assert.ok(k.restsOn(resting.value).some((r) => r.kind === "assumption"));
  // Code that belongs to no module assumes under no name.
  const bare = call(kp("assume"), byte(k, 0));
  assert.deepEqual(k.restsOn(k.evaluate(bare).value), [{ kind: "assumption", by: "", at: bare }]);
  // Nothing an assumption does makes a claim decided, and a claim that is simply true is still decided.
  assert.equal(k.outcomeOf(k.evaluate(call(kp("claim"), call(isZero, byte(k, 0)))).value), "decided");
});

test("what decides a claim may answer that it cannot tell: the claim is done, undecided, and holds nothing back", () => {
  const { k, isZero, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const reason = (t: string) => k.bits(new TextEncoder().encode(t));
  const r = k.evaluate(call(kp("claim"), call(kp("undecided"), reason("no rule applies"))));
  assert.equal(r.refuted, false);
  assert.equal(k.outcomeOf(r.value), "undecided");
  assert.equal(k.reasonOf(r.value), "no rule applies");
  assert.notEqual(k.kind(r.value), "expression", "it is done: nothing waits");
  assert.deepEqual(k.waiting(), []);
  // What follows such a claim goes ahead.
  k.evaluate(call(kp("then"), call(kp("claim"), call(kp("undecided"), reason("no rule applies"))), call(say, byte(k, 1))));
  assert.deepEqual(said, [1]);
  // A claim that waits on a value is another thing: what follows it waits too.
  said.length = 0;
  const c = k.cell();
  const waits = k.evaluate(call(kp("then"), call(kp("claim"), call(isZero, c)), call(say, byte(k, 2))));
  assert.equal(k.kind(waits.value), "expression");
  assert.deepEqual(said, []);
  k.fill(c, byte(k, 0), { hold: true });
  k.advance();
  assert.deepEqual(said, [2]);
  // An undecided answer is neither true nor false: a conditional on it is refuted.
  assert.equal(k.evaluate(call(kp("if"), call(kp("claim"), call(kp("undecided"), reason("x"))), byte(k, 1), byte(k, 2))).refuted, true);
  // It cannot be used to refute, or to decide.
  assert.equal(k.evaluate(call(kp("undecided"), k.structure([]))).refuted, true, "the reason is a text");
});

test("a refusal is a refutation with a reason, and a withheld capability is one that happens when it is used", () => {
  const { k, call, kp } = setup();
  const reason = (t: string) => k.bits(new TextEncoder().encode(t));
  const r = k.evaluate(call(kp("refuse"), reason("the capability files was withheld")));
  assert.equal(r.refuted, true);
  assert.equal(k.reasonOf(r.value), "the capability files was withheld");
  // Handed to a module in place of a capability, it refutes nothing until the module uses it.
  const [files, flag] = [k.param("files"), k.param("flag")];
  const m = k.module(k.composedFunction([files, flag], call(kp("if"), flag, call(files, byte(k, 1)), byte(k, 0))), 0,
    [{ role: "capability", name: "files" }, { role: "input", name: "flag" }]);
  const withheld = call(kp("refuse"), reason("the capability files was withheld"));
  assert.equal(num(k, k.evaluate(call(m, withheld, truth(k, false))).value), 0);
  const used = k.evaluate(call(m, withheld, truth(k, true)));
  assert.equal(k.reasonOf(used.value), "the capability files was withheld");
  assert.equal(k.evaluate(call(kp("refuse"), k.structure([]))).refuted, true);
});

test("a private member is an entry keyed by a key: only that key reads it", () => {
  const { k, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const size = k.primitiveFunction({ purity: "pure", hash: hash(52), name: "size", arity: 1, run: (a, c) => c.bits(Uint8Array.of(c.entriesOf(a[0]).length)) });
  const a = k.symbol("t.a");
  // module(key, out) => [ {a: 1, <key>: out(42), 3},  o => get(o, key) ]
  const make = (extra: number) => {
    const [key, o, outP] = [k.param("key"), k.param("o"), k.param("out")];
    const obj = k.structure([[a, byte(k, 1)], [key, call(outP, byte(k, 42))], [null, byte(k, extra)]]);
    return k.module(k.composedFunction([key, outP], k.structure([[null, obj], [null, k.composedFunction([o], call(kp("get"), o, key))]])), 1, [{ role: "capability", name: "output" }]);
  };
  const part = (m: Value, i: number) => k.evaluate(call(kp("get"), call(m, say), byte(k, i))).value;
  const [m, other] = [make(3), make(4)];
  const [obj, read] = [part(m, 0), part(m, 1)];
  const big = (v: Value) => k.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  // Without the key: the entry has no place, is not counted, and nothing tells that it is there.
  assert.equal(big(k.evaluate(call(kp("count"), obj)).value), 2);
  assert.equal(num(k, k.evaluate(call(kp("get"), obj, byte(k, 0))).value), 1);
  assert.equal(num(k, k.evaluate(call(kp("get"), obj, byte(k, 1))).value), 3, "the place after the private entry");
  assert.equal(k.evaluate(call(kp("get"), obj, byte(k, 2))).refuted, true);
  // A primitive function is handed the structure without it, and it is not evaluated for that.
  assert.equal(num(k, k.evaluate(call(size, obj)).value), 2);
  assert.deepEqual(said, [], "nothing needed the private entry");
  // With the key, through the module's own function.
  assert.equal(num(k, k.evaluate(call(read, obj)).value), 42);
  assert.deepEqual(said, [42]);
  // Another module's key reads nothing, and the refusal does not say whether an entry is there.
  const wrong = k.evaluate(call(part(other, 1), obj));
  assert.match(k.reasonOf(wrong.value) ?? "", /no entry under that key/);
  // The host, which is trusted, sees every entry.
  assert.equal(k.entriesOf(obj).length, 3);
  assert.equal(k.isKey(k.entriesOf(obj)[1][0] as Value), true);
});

test("a module names only what its blocks bind and what it is handed", () => {
  const { k, add, call, kp } = setup();
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a) => a[0] });
  const [out, secret, x] = [k.symbol("host.output"), k.symbol("session.password"), k.symbol("m.x")];
  // A function with a free name is not a module, whatever a host might later mean by the name.
  assert.throws(() => k.module(k.composedFunction([], call(out, secret)), 0), /free name\(s\) host\.output, session\.password/);
  // A name a block inside it binds is not free, nor is a parameter.
  const p = k.param("out");
  const ok = k.module(k.composedFunction([p], within(k, [[x, byte(k, 2)]], call(p, call(add, x, x)))), 0);
  assert.equal(num(k, k.evaluate(call(ok, say)).value), 4);
  // A free name in a branch that is never taken is refused too: the check reads the text.
  assert.throws(() => k.module(k.composedFunction([], call(kp("if"), truth(k, true), byte(k, 1), secret)), 0), /free name/);
});

test("a function made in a block inside a module keeps the block's names", () => {
  const { k, add, call, kp } = setup();
  const [kk, f] = [k.symbol("m.k"), k.symbol("m.f")];
  const n = k.param("n");
  const m = k.module(k.composedFunction([], within(k, [[kk, byte(k, 7)], [f, k.composedFunction([n], call(add, n, kk))]], k.structure([[null, f]]))), 0);
  const made = k.evaluate(call(kp("get"), call(m), byte(k, 0))).value;
  assert.equal(num(k, k.evaluate(call(made, byte(k, 1))).value), 8);
});

test("a built function reads nothing from where it is built: its free names are supplied", () => {
  const { k, add, call, kp } = setup();
  const [v, lib, got] = [k.symbol("m.v"), k.symbol("m.lib"), k.symbol("m.got")];
  // The description of () => add(v, 1), with v left free: the function is written with no
  // block around it. (A description carries the bindings its function reads, so the
  // description of a function made in a block that binds v has no free name; the test
  // below holds it.)
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([], call(add, v, byte(k, 1))))).value;
  // Built with no value for v: refused, also where a block around the call binds a v of its own.
  const bare = k.evaluate(call(kp("build"), d, k.structure([])));
  assert.match(k.reasonOf(bare.value) ?? "", /leaves m\.v free/);
  const around = k.evaluate(within(k, [[v, byte(k, 78)]], call(kp("build"), d, k.structure([]))));
  assert.match(k.reasonOf(around.value) ?? "", /leaves m\.v free/, "the caller's binding is not read");
  // Built with a value for v: it uses that value, wherever it is called.
  const built = within(k, [[lib, call(kp("build"), d, k.structure([[v, byte(k, 41)]]))]], within(k, [[v, byte(k, 99)], [got, call(lib)]], got));
  assert.equal(num(k, k.evaluate(built).value), 42);
  // A name a block inside the description binds is that block's, whatever is supplied under the same name.
  const own = k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([], within(k, [[v, byte(k, 5)]], call(add, v, byte(k, 1)))))).value;
  assert.equal(num(k, k.evaluate(call(call(kp("build"), own, k.structure([[v, byte(k, 41)]])))).value), 6);
});

test("a description is a program that means the same: it carries the bindings its function reads", () => {
  const { k, add, call, kp } = setup();
  const [v, f, n] = [k.symbol("m.v"), k.symbol("m.f"), k.param("n")];
  const none = k.structure([]);
  const describe = (x: Value) => k.evaluate(call(kp("describe"), k.inspectionRight(), x)).value;
  // A function made in a block that binds v to plain data: the value is written where it is used.
  const closure = k.evaluate(within(k, [[v, byte(k, 7)]], k.composedFunction([n], call(add, n, v)))).value;
  const plain = describe(closure);
  assert.equal(form(k, plain).form, "function", "a binding that is plain data needs no block");
  assert.equal(num(k, k.evaluate(call(call(kp("build"), plain, none), byte(k, 1))).value), 8, "built again with no names, it still adds 7");
  // A function that calls another binding of its block: the description is a block around it.
  const twoStep = k.evaluate(
    within(k, [[v, k.composedFunction([n], call(add, n, byte(k, 10)))], [f, k.composedFunction([n], call(v, call(v, n)))]], f),
  ).value;
  const around = form(k, describe(twoStep));
  assert.equal(around.form, "apply", "a block around the function");
  assert.equal(text(k, form(k, around.parts[0]).parts[0]), "block");
  assert.equal(num(k, k.evaluate(call(call(kp("build"), describe(twoStep), none), byte(k, 1))).value), 21);
});

test("a description carries a function's own binding: a recursive function is built again and runs", () => {
  const { k, mul, dec, isZero, call, kp } = setup();
  const [fact, n] = [k.symbol("m.fact"), k.param("n")];
  const factFn = k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 1), call(mul, n, call(fact, call(dec, n)))));
  const made = k.evaluate(within(k, [[fact, factFn]], fact)).value;
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), made)).value;
  assert.equal(form(k, d).form, "apply", "a block that binds the function's own name");
  // Built where a block binds the same name to something else: the description's own binding is the one read.
  const again = within(k, [[fact, byte(k, 0)]], call(call(kp("build"), d, k.structure([])), byte(k, 5)));
  assert.equal(num(k, k.evaluate(again).value), 120);
});

test("a description says once with a binding: an argument used twice is performed once when built again", () => {
  const { k, add, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const [s, a] = [k.symbol("m.say"), k.param("a")];
  // (a => (() => a + a))(say(3)), with say a free name: the function made holds the argument, not yet evaluated, twice.
  const made = k.evaluate(call(k.composedFunction([a], k.composedFunction([], call(add, a, a))), call(s, byte(k, 3)))).value;
  assert.deepEqual(said, [], "nothing needed the argument");
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), made)).value;
  const block = form(k, d);
  assert.equal(block.form, "apply", "a block around the function");
  assert.equal(k.entriesOf(form(k, k.entriesOf(block.parts[1])[0][1]).parts[0]).length, 1, "one binding: the shared argument");
  // Built again with the capability supplied for the name, and called: one effect, as in the program described.
  const r = k.evaluate(call(call(kp("build"), d, k.structure([[s, say]]))));
  assert.equal(num(k, r.value), 6);
  assert.deepEqual(said, [3], "performed once");
  // An argument used once needs no binding.
  const once = k.evaluate(call(k.composedFunction([a], k.composedFunction([], call(add, a, byte(k, 1)))), call(s, byte(k, 3)))).value;
  assert.equal(form(k, k.evaluate(call(kp("describe"), k.inspectionRight(), once)).value).form, "function");
});

test("a name the kernel picks for a binding is not one the description already writes", () => {
  const { k, add, call, kp } = setup();
  const [v, a] = [k.symbol("m.v"), k.param("a")];
  const outer = k.composedFunction([a], call(add, a, byte(k, 1)));
  // In a block that binds v to a function, a function whose body has a block of its own binding v.
  const made = k.evaluate(
    within(k, [[v, outer]], k.composedFunction([a], call(add, call(v, a), within(k, [[v, byte(k, 100)]], v)))),
  ).value;
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), made)).value;
  const names = k.entriesOf(form(k, k.entriesOf(form(k, d).parts[1])[0][1]).parts[0]).map(([key]) => k.symbolName(key as Value));
  assert.deepEqual(names, ["m.v_2"], "the outer v is renamed: the inner block writes v");
  assert.equal(num(k, k.evaluate(call(call(kp("build"), d, k.structure([])), byte(k, 1))).value), 102);
});
