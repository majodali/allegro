// Metadata fields and their rules.
//
// Whose: the kernel stream (lane R). Chunk K17 of docs/plans/book-pass.md;
// the design is docs/records/book-pass/k17-metadata-fields-proposal.md, as
// ruled on 2026-12-12. Each test names the sentence of that design it holds.
//
// These tests run on both kernels: next/kernel/reference.test.ts loads this
// file again on the reference kernel.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Kernel, PrimitiveDeclaration, Value } from "./interface.js";
import { createKernel } from "./create.js";

const hash = (n: number) => "sha256:" + n.toString(16).padStart(64, "0");

function setup() {
  const k = createKernel();
  const byte = (n: number) => k.bits(Uint8Array.of(n));
  const num = (v: Value) => k.bitsOf(k.current(v)).bytes[0];
  const pure = (name: string, n: number, arity: number, f: (...xs: number[]) => number): Value =>
    k.primitiveFunction({ purity: "pure", hash: hash(n), name, arity, run: (args, c) => c.bits(Uint8Array.of(f(...args.map((a) => c.bitsOf(a).bytes[0])) & 255)) });
  const add = pure("add", 1, 2, (a, b) => a + b);
  const call = (fn: Value, ...args: Value[]) => k.expression(fn, args);
  const kp = (name: string) => k.kernelPrimitive(name);
  const sym = (name: string) => k.symbolData(name);
  const get = (s: Value, key: Value) => call(kp("get"), s, key);
  const value = (e: Value) => {
    const r = k.evaluate(e, { steps: 1_000_000 });
    assert.equal(r.refuted, false, r.refuted ? (k.reasonOf(r.value) ?? "refuted") : "");
    return k.current(r.value);
  };
  const refusal = (e: Value): string => {
    const r = k.evaluate(e, { steps: 1_000_000 });
    assert.equal(r.refuted, true, "it should be refused");
    return k.reasonOf(r.value) ?? "";
  };
  /** A rule: a function of what is carried. `body` is given the rule's one parameter. */
  const rule = (body: (on: Value) => Value): Value => {
    const on = k.param("on");
    return k.composedFunction([on], body(on));
  };
  /** The field on a result is what the first argument carries. */
  const ofFirst = rule((on) => get(get(on, sym("args")), byte(0)));
  /** The field on a result is what the second argument carries. */
  const ofSecond = rule((on) => get(get(on, sym("args")), byte(1)));
  /** No result carries the field. */
  const none = rule(() => k.structure([]));
  /** Every result the rule is asked about carries the field, with this value. */
  const always = (x: Value) => rule(() => k.structure([[null, x]]));
  const register = (name: string, r: Value) => value(call(kp("register"), sym(name), r));
  const carried = (v: Value, name: string) => call(kp("carried"), v, sym(name), sym("nothing"));
  /** What a field holds on a value, as a symbol's name; "nothing" where the value does not carry it. */
  const read = (v: Value, name: string) => k.symbolName(value(carried(v, name)));
  return { k, byte, num, pure, add, call, kp, sym, get, value, refusal, rule, ofFirst, ofSecond, none, always, register, carried, read };
}

test("registering a field gives its writer; a value written carries the field, and the value given is not changed (design 3.1)", () => {
  const { k, byte, num, call, sym, value, none, register, read } = setup();
  const write = register("unit", none);
  assert.equal(k.kind(write), "primitive-function");
  const three = byte(3);
  const metres = value(call(write, three, sym("m")));
  assert.equal(k.kind(metres), "bits");
  assert.equal(num(metres), 3);
  assert.equal(read(metres, "unit"), "m");
  assert.equal(read(three, "unit"), "nothing");
  // A host reads the fields, and writes none.
  assert.deepEqual(k.fieldsOf(metres).map((f) => k.symbolName(f)), ["unit"]);
  assert.equal(k.symbolName(k.field(metres, sym("unit")) as Value), "m");
  assert.deepEqual(k.fieldsOf(three), []);
  assert.equal(k.field(three, sym("unit")), undefined);
});

test("a structure and a function carry a field as bits do, and stay what they were (design 3.6)", () => {
  const { k, byte, num, call, kp, sym, value, none, register, read } = setup();
  const write = register("unit", none);
  const record = value(call(write, k.structure([[sym("a"), byte(7)]]), sym("s")));
  assert.equal(k.kind(record), "structure");
  assert.equal(read(record, "unit"), "s");
  assert.equal(num(value(call(kp("get"), record, sym("a")))), 7);
  const x = k.param("x");
  const f = value(call(write, k.composedFunction([x], x), sym("f")));
  assert.equal(k.kind(f), "composed-function");
  assert.equal(read(f, "unit"), "f");
  assert.equal(num(value(call(f, byte(9)))), 9);
});

test("where a field is not carried, what is given in its place is the answer, and is evaluated only then (design 3.1)", () => {
  const { k, byte, call, kp, sym, value, refusal, none, register } = setup();
  const write = register("unit", none);
  const metres = value(call(write, byte(3), sym("m")));
  const refuses = call(kp("refuse"), k.bits(new TextEncoder().encode("never read")));
  // Carried: what is given in its place would be a refutation, and is not evaluated.
  assert.equal(k.symbolName(value(call(kp("carried"), metres, sym("unit"), refuses))), "m");
  // Not carried: it is.
  assert.match(refusal(call(kp("carried"), byte(3), sym("unit"), refuses)), /never read/);
});

test("a rule is asked where a primitive function is applied to a value that carries its field (design 3.3)", () => {
  const { byte, num, add, call, sym, value, ofFirst, register, read } = setup();
  const unit = register("unit", ofFirst);
  const metres = value(call(unit, byte(3), sym("m")));
  const feet = value(call(unit, byte(4), sym("ft")));
  const sum = value(call(add, metres, feet));
  assert.equal(num(sum), 7);
  assert.equal(read(sum, "unit"), "m");
  assert.equal(read(value(call(add, feet, metres)), "unit"), "ft");
  // One argument carries it and one does not: the rule of the first argument's field finds none there.
  assert.equal(read(value(call(add, byte(1), metres)), "unit"), "nothing");
  assert.equal(read(value(call(add, metres, byte(1))), "unit"), "m");
});

test("two fields on one value are both asked about and both carried: the second does not erase the first (design 1, and the present tree's fault)", () => {
  const { byte, add, call, sym, value, ofFirst, register, read } = setup();
  const [unit, grade] = [register("unit", ofFirst), register("grade", ofFirst)];
  const both = value(call(grade, call(unit, byte(3), sym("m")), sym("high")));
  assert.equal(read(both, "unit"), "m");
  assert.equal(read(both, "grade"), "high");
  const sum = value(call(add, both, byte(1)));
  assert.equal(read(sum, "unit"), "m");
  assert.equal(read(sum, "grade"), "high");
});

test("a rule is never asked about a result none of whose inputs carry its field: it cannot put the field on such a value (design 3.3)", () => {
  const { byte, add, call, sym, value, always, register, read } = setup();
  const mark = register("trusted", always(sym("yes")));
  // The rule answers "carried" whatever it is asked. It is not asked here.
  assert.equal(read(value(call(add, byte(3), byte(4))), "trusted"), "nothing");
  // Asked, it answers as it does.
  assert.equal(read(value(call(add, call(mark, byte(3), sym("yes")), byte(4))), "trusted"), "yes");
});

test("what a primitive gives carries what the rules answer and nothing else, though it hands back its own argument (design 3.3)", () => {
  const { k, byte, call, sym, value, none, register, read } = setup();
  const write = register("unit", none);
  const metres = value(call(write, byte(3), sym("m")));
  // A primitive whose host code gives back the very value it was given.
  const itself = k.primitiveFunction({ purity: "pure", hash: hash(77), name: "itself", arity: 1, run: (args) => args[0] });
  assert.equal(read(value(call(itself, metres)), "unit"), "nothing");
  // The value it was given still carries its field.
  assert.equal(read(metres, "unit"), "m");
});

test("the kernel's primitives that compute on data ask rules as a pure primitive does (design 3.3)", () => {
  const { k, byte, call, kp, sym, value, ofFirst, register, read } = setup();
  const write = register("unit", ofFirst);
  const metres = value(call(write, byte(3), sym("m")));
  assert.equal(read(value(call(kp("join"), metres, byte(4))), "unit"), "m");
  assert.equal(read(value(call(kp("slice"), metres, k.bits(Uint8Array.of(0, 0, 0, 0)), k.bits(Uint8Array.of(0, 0, 0, 4)))), "unit"), "m");
  assert.equal(read(value(call(kp("length"), metres)), "unit"), "m");
  assert.equal(read(value(call(kp("same"), metres, byte(3))), "unit"), "m");
});

test("no rule is asked for a call of a composed function, for a branch taken, or for an entry read; a structure built carries nothing of its entries (design 3.3)", () => {
  const { k, byte, call, kp, sym, value, none, register, read } = setup();
  // The rule carries nothing: wherever the field is still carried below, no rule was asked.
  const write = register("unit", none);
  const metres = value(call(write, byte(3), sym("m")));
  const x = k.param("x");
  assert.equal(read(value(call(k.composedFunction([x], x), metres)), "unit"), "m");
  assert.equal(read(value(call(kp("if"), k.bits(Uint8Array.of(1), 1), metres, byte(0))), "unit"), "m");
  const holding = k.structure([[sym("a"), metres]]);
  assert.equal(read(value(call(kp("get"), holding, sym("a"))), "unit"), "m");
  assert.equal(read(value(holding), "unit"), "nothing");
});

test("telling two values apart compares what they are, not what they carry (design 3.6)", () => {
  const { k, byte, call, kp, sym, value, none, register } = setup();
  const write = register("unit", none);
  const metres = value(call(write, byte(3), sym("m")));
  assert.deepEqual([...k.bitsOf(value(call(kp("same"), metres, byte(3)))).bytes], [1]);
  assert.deepEqual([...k.bitsOf(value(call(kp("same"), metres, byte(4)))).bytes], [0]);
});

test("a symbol carries no field: writing one is refused, and what a rule answers for a symbol is not carried (design 3.6)", () => {
  const { byte, call, kp, sym, value, refusal, ofFirst, register, read } = setup();
  const write = register("unit", ofFirst);
  assert.match(refusal(call(write, sym("a"), sym("m"))), /a field is carried by bits, a structure or a function, and this is of kind symbol/);
  const metres = value(call(write, byte(3), sym("m")));
  // `kind` gives a symbol. The rule answers that it carries the field; nothing is refused, and nothing is carried.
  assert.equal(read(value(call(kp("kind"), metres)), "unit"), "nothing");
});

test("a registration is refused where the name is no symbol, or the rule is no function of one structure (design 3.5)", () => {
  const { k, byte, call, kp, sym, refusal, none } = setup();
  assert.match(refusal(call(kp("register"), byte(1), none)), /a field is registered under a symbol/);
  assert.match(refusal(call(kp("register"), sym("unit"), byte(1))), /a field's rule is a composed function/);
  const [a, b] = [k.param("a"), k.param("b")];
  assert.match(refusal(call(kp("register"), sym("unit"), k.composedFunction([a, b], a))), /a field's rule takes one structure/);
});

test("a rule that holds a capability, a value not yet known, or a function that calls itself is refused when it is registered (design 3.4)", () => {
  const { k, call, kp, sym, refusal, rule } = setup();
  const says = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (args) => args[0] } as PrimitiveDeclaration);
  assert.match(refusal(call(kp("register"), sym("a"), rule((on) => call(says, on)))), /cannot be the rule of the field a: it holds a capability/);
  assert.match(refusal(call(kp("register"), sym("b"), rule(() => k.cell()))), /cannot be the rule of the field b: it holds a value that is not yet known/);
  // A function that calls itself, by the name a block binds it to.
  const on = k.param("on");
  const loop = k.symbol("fields.loop");
  const itself = call(kp("block"), k.structure([[loop, k.composedFunction([on], call(loop, on))]]), loop);
  assert.match(refusal(call(kp("register"), sym("c"), itself)), /cannot be the rule of the field c: a function it holds calls itself/);
});

test("a rule that answers neither [] nor a structure of one entry is a refutation that names the field (design 3.5)", () => {
  const { k, byte, add, call, sym, value, refusal, rule, register } = setup();
  const number = register("n", rule(() => byte(1)));
  assert.match(refusal(call(add, value(call(number, byte(3), sym("x"))), byte(1))), /the rule of the field n gave neither \[\] nor a structure of one entry/);
  const two = register("two", rule(() => k.structure([[null, byte(1)], [null, byte(2)]])));
  assert.match(refusal(call(add, value(call(two, byte(3), sym("x"))), byte(1))), /the rule of the field two gave neither/);
  const keyed = register("keyed", rule(() => k.structure([[sym("a"), byte(1)]])));
  assert.match(refusal(call(add, value(call(keyed, byte(3), sym("x"))), byte(1))), /the rule of the field keyed gave neither/);
});

test("a rule that does not end in its budget is a refutation: here it applies a function it was given as the field's value (design 3.4)", () => {
  const { k, byte, add, call, kp, sym, get, value, refusal, rule, register } = setup();
  // The rule applies what the first argument carries.
  const applies = register("f", rule((on) => call(get(get(get(on, sym("args")), byte(0)), byte(0)), on)));
  const x = k.param("x");
  const loop = k.symbol("fields.forever");
  const forever = value(call(kp("block"), k.structure([[loop, k.composedFunction([x], call(loop, x))]]), loop));
  assert.match(refusal(call(add, call(applies, byte(3), forever), byte(1))), /the rule of the field f did not end in 10000 steps/);
});

test("a field has one owner: the same module registers nothing new and is given the same writer, and another module is refused (design 1)", () => {
  const { k, byte, call, kp, sym, value, refusal, none, read } = setup();
  const n = k.param("n");
  // A module that registers the field and gives its writer. Each instance is the module's.
  const owner = k.module(k.composedFunction([n], call(kp("register"), sym("unit"), none)), 0, [{ role: "input", name: "n" }]);
  const [first, second] = [value(call(owner, byte(1))), value(call(owner, byte(2)))];
  assert.equal(read(value(call(second, byte(3), sym("m"))), "unit"), "m");
  assert.equal(read(value(call(first, byte(3), sym("m"))), "unit"), "m");
  assert.equal(first, second, "the second instance is given the writer the first was");
  // Another module, whose text differs, registers the same name.
  const other = k.module(k.composedFunction([n], call(kp("register"), sym("unit"), k.composedFunction([k.param("on")], k.structure([[null, n]])))), 0, [{ role: "input", name: "n" }]);
  assert.match(refusal(call(other, byte(1))), /the field unit is registered by another module/);
});

test("a writer is reached by no name: the kernel has no primitive called write (design 1)", () => {
  const { k } = setup();
  assert.ok(!k.kernelPrimitiveNames().includes("write"));
  assert.throws(() => k.kernelPrimitive("write"), /the kernel has no primitive named "write"/);
});

test("a host reads the kernel's own fields under the kernel's names (design 3.7)", () => {
  const { k, call, kp, value } = setup();
  const key = k.param("key");
  const made = value(call(k.module(k.composedFunction([key], key), 1)));
  assert.deepEqual(k.fieldsOf(made).map((f) => k.symbolName(f)), ["kernel.key"]);
  assert.ok(k.field(made, k.symbolData("kernel.key")) !== undefined);
  const decided = k.evaluate(call(kp("claim"), k.bits(Uint8Array.of(1), 1))).value;
  assert.deepEqual(k.fieldsOf(decided).map((f) => k.symbolName(f)), ["kernel.outcome"]);
  assert.equal(k.symbolName(k.field(decided, k.symbolData("kernel.outcome")) as Value), "decided");
});

test("a function specialized while a field is registered still reads the field of what it is given, where a branch found it equal to plain bits", () => {
  const { k, byte, call, kp, sym, value, ofFirst, register, carried } = setup();
  const write = register("unit", ofFirst);
  const t = k.param("t");
  // The first byte of t, which carries what t carries. if it == 3 then (what it carries) else `other
  const first = call(kp("slice"), t, k.bits(Uint8Array.of(0, 0, 0, 0)), k.bits(Uint8Array.of(0, 0, 0, 8)));
  const f = k.composedFunction([t], call(kp("if"), call(kp("same"), first, byte(3)), carried(first, "unit"), sym("other")));
  const made = value(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 0, 39, 16))));
  assert.equal(k.kind(made), "composed-function");
  const metres = value(call(write, byte(3), sym("m")));
  // Specializing, the branch knows the byte is the same bits as 3. It does not know what the byte carries.
  for (const g of [f, made]) {
    assert.equal(k.symbolName(value(call(g, metres))), "m");
    assert.equal(k.symbolName(value(call(g, byte(3)))), "nothing");
    assert.equal(k.symbolName(value(call(g, byte(4)))), "other");
  }
});

test("two values of the same bits that carry different fields are not the same information: a module given each is two instances", () => {
  const { k, byte, call, sym, value, none, register, carried } = setup();
  const write = register("unit", none);
  const n = k.param("n");
  const reads = k.module(k.composedFunction([n], carried(n, "unit")), 0, [{ role: "input", name: "n" }]);
  // Each is given as a value already worked out: the same bits, carrying nothing, `m`, and `ft`.
  const [metres, feet] = [value(call(write, byte(3), sym("m"))), value(call(write, byte(3), sym("ft")))];
  assert.equal(k.symbolName(value(call(reads, byte(3)))), "nothing");
  assert.equal(k.symbolName(value(call(reads, metres))), "m");
  assert.equal(k.symbolName(value(call(reads, feet))), "ft");
  assert.equal(k.symbolName(value(call(reads, byte(3)))), "nothing");
});

test("specializing, a known argument that carries a field is not the same known argument as its bits: each has a specialized instance of its own", () => {
  const { k, byte, call, kp, sym, value, none, register, carried } = setup();
  const write = register("unit", none);
  const metres = value(call(write, byte(3), sym("m")));
  const at = (v: Value, from: number, bits: number) => call(kp("slice"), v, k.bits(Uint8Array.of(0, 0, 0, from)), k.bits(Uint8Array.of(0, 0, 0, bits)));
  // walk(c, u) => if the first byte of u is a space then walk(c, the next byte of u) else (what c carries)
  const [c, u, t] = [k.param("c"), k.param("u"), k.param("t")];
  const name = k.symbol("fields.walk");
  const walk = value(call(kp("block"), k.structure([[name, k.composedFunction([c, u], call(kp("if"), call(kp("same"), at(u, 0, 8), byte(32)), call(name, c, at(u, 8, 8)), carried(c, "unit")))]]), name));
  // f(t) => if the first byte of t is 1 then walk(3 that carries `m, the rest) else walk(3, the rest)
  const f = k.composedFunction([t], call(kp("if"), call(kp("same"), at(t, 0, 8), byte(1)), call(walk, metres, at(t, 8, 16)), call(walk, byte(3), at(t, 8, 16))));
  const made = value(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 1, 134, 160))));
  assert.equal(k.kind(made), "composed-function");
  for (const g of [f, made]) {
    assert.equal(k.symbolName(value(call(g, k.bits(Uint8Array.of(1, 32, 5))))), "m");
    assert.equal(k.symbolName(value(call(g, k.bits(Uint8Array.of(2, 32, 5))))), "nothing");
    assert.equal(k.symbolName(value(call(g, k.bits(Uint8Array.of(1, 5, 5))))), "m");
    assert.equal(k.symbolName(value(call(g, k.bits(Uint8Array.of(2, 5, 5))))), "nothing");
  }
});

// Found on 2026-12-11 with `f(n) => [n]` of the standard language, whose array is typed by its item: the function
// made carried the type as it was left, with the unknown `n` in it. A call puts its arguments into what a body
// writes and not into what a value carries, so the type was unknown at every call and the answer never known.
test("a function specialized whose answer carries a field worked out from what it is given: each call writes the field", () => {
  const { k, byte, num, add, call, kp, value, none, register, carried } = setup();
  const write = register("unit", none);
  const n = k.param("n");
  // write([n], n + 1), write(7, n + 1) and write(m => m, n + 1): a structure, bits and a function, each carrying what the call works out.
  const m = k.param("m");
  for (const carrier of [k.structure([[null, n]]), byte(7), k.composedFunction([m], m)]) {
    const f = k.composedFunction([n], call(write, carrier, call(add, n, byte(1))));
    const made = value(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 0, 39, 16))));
    assert.equal(k.kind(made), "composed-function");
    for (const g of [f, made]) {
      assert.equal(num(value(carried(call(g, byte(5)), "unit"))), 6);
      assert.equal(num(value(carried(call(g, byte(9)), "unit"))), 10);
    }
  }
});
