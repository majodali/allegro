// A function applied to a list of arguments: the kernel primitive `apply`.
//
// Whose: the kernel stream (lane R). Chunk K20 of docs/plans/book-pass.md;
// the design is docs/records/book-pass/kernel-apply.md, ruled 2026-12-03.
// Each test names the sentence of that design it holds.
//
// These tests run on both kernels: next/kernel/reference.test.ts loads this
// file again on the reference kernel.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Value } from "./interface.js";
import { createKernel } from "./create.js";

const hash = (n: number) => "sha256:" + n.toString(16).padStart(64, "0");

function setup() {
  const k = createKernel();
  const byte = (n: number) => k.bits(Uint8Array.of(n));
  const num = (v: Value) => k.bitsOf(k.current(v)).bytes[0];
  const add = k.primitiveFunction({ purity: "pure", hash: hash(1), name: "add", arity: 2, run: (args, c) => c.bits(Uint8Array.of((c.bitsOf(args[0]).bytes[0] + c.bitsOf(args[1]).bytes[0]) & 255)) });
  const call = (fn: Value, ...args: Value[]) => k.expression(fn, args);
  const kp = (name: string) => k.kernelPrimitive(name);
  const list = (...items: Value[]) => k.structure(items.map((i) => [null, i] as const));
  const apply = (f: Value, args: Value) => call(kp("apply"), f, args);
  const text = (t: string) => k.bits(new TextEncoder().encode(t));
  const run = (e: Value) => k.evaluate(e, { steps: 1_000_000 });
  const value = (e: Value) => {
    const r = run(e);
    assert.equal(r.refuted, false, r.refuted ? (k.reasonOf(r.value) ?? "refuted") : "");
    return k.current(r.value);
  };
  const refusal = (e: Value): string => {
    const r = run(e);
    assert.equal(r.refuted, true, "it should be refused");
    return k.reasonOf(r.value) ?? "";
  };
  /** A function of n parameters; `body` is given them. */
  const fn = (n: number, body: (...ps: Value[]) => Value): Value => {
    const ps = Array.from({ length: n }, (_, i) => k.param("p" + i));
    return k.composedFunction(ps, body(...ps));
  };
  return { k, byte, num, add, call, kp, list, apply, text, run, value, refusal, fn };
}

test("the primitive is listed, of two arguments, and the interface is version 3", () => {
  const { k } = setup();
  assert.ok(k.kernelPrimitiveNames().includes("apply"));
  assert.equal(k.interfaceVersion, 3);
});

test("it gives what `f(args[0], …)` gives: a primitive function, a composed one and a kernel primitive", () => {
  const { k, byte, num, add, apply, list, value, fn, kp, call } = setup();
  assert.equal(num(value(apply(add, list(byte(3), byte(4))))), 7);
  const second = fn(2, (a, b) => b);
  assert.equal(num(value(apply(second, list(byte(1), byte(2))))), 2);
  assert.equal(num(value(apply(fn(0, () => byte(9)), list()))), 9);
  // A kernel primitive is applied the same way: `count` of a structure of three.
  assert.equal(num(value(call(kp("slice"), apply(kp("count"), list(list(byte(0), byte(0), byte(0)))), byte(56), byte(8)))), 3);
  void k;
});

test("the list may be worked out: its number of entries is not written in the text", () => {
  const { byte, num, add, apply, list, value, call, kp } = setup();
  const built = call(kp("put"), list(byte(5)), list(), byte(6));
  assert.equal(num(value(apply(add, built))), 11);
});

test("an entry is evaluated only where the function needs it", () => {
  const { byte, num, apply, list, value, fn, call, kp, text } = setup();
  const first = fn(2, (a) => a);
  assert.equal(num(value(apply(first, list(byte(1), call(kp("refuse"), text("not needed")))))), 1);
});

test("an entry with a key is no argument", () => {
  const { k, byte, num, add, apply, value } = setup();
  const args = k.structure([[null, byte(1)], [k.symbolData("m.note"), byte(50)], [null, byte(2)]]);
  assert.equal(num(value(apply(add, args))), 3);
});

test("too few or too many refuses as an application written out does", () => {
  const { byte, apply, list, refusal, fn, call } = setup();
  const two = fn(2, (a) => a);
  assert.equal(refusal(apply(two, list(byte(1)))), refusal(call(two, byte(1))));
  assert.match(refusal(apply(two, list(byte(1), byte(2), byte(3)))), /a function of 2 parameter\(s\) was given 3 argument\(s\)/);
});

test("what is no structure refuses, and a list not yet known waits", () => {
  const { k, byte, num, add, apply, list, refusal, run } = setup();
  assert.equal(refusal(apply(add, byte(1))), "a function is applied to a structure of arguments");
  const cell = k.cell();
  const r = run(apply(add, cell));
  assert.equal(r.refuted, false);
  assert.equal(k.kind(k.current(r.value)), "expression", "the application waits on its list");
  k.fill(cell, list(byte(2), byte(2)));
  assert.equal(num(k.current(r.value)), 4);
});

test("specializing opens the application where the function and the number of entries are known", () => {
  const { k, byte, num, add, apply, list, value, fn, call, kp } = setup();
  // x => apply(add, [x, 1]) specialized: what is made holds no call of `apply`.
  const f = fn(1, (x) => apply(add, list(x, byte(1))));
  const made = value(call(kp("specialize"), f, k.bits(Uint8Array.of(0, 0, 39, 16))));
  const applyPrimitive = k.current(kp("apply"));
  let met = 0;
  const walk = (v: Value) => {
    const c = k.current(v);
    if (c === applyPrimitive) met++;
    else if (k.kind(c) === "expression") {
      const e = k.expressionOf(c);
      walk(e.fn);
      e.args.forEach(walk);
    } else if (k.kind(c) === "structure") k.entriesOf(c).forEach(([, e]) => walk(e));
  };
  walk(k.composedFunctionOf(made).body);
  assert.equal(met, 0, "the function made still calls `apply`");
  // The same walk finds the call in the function as written, so it would find one left.
  walk(k.composedFunctionOf(f).body);
  assert.equal(met, 1);
  assert.equal(num(value(call(made, byte(4)))), 5);
});
