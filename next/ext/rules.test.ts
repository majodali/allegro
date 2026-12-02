// The common rules of next/ext/lib/rules.alg, registered and asked.
//
// Whose: the kernel stream (lane R). Chunk K17 of docs/plans/book-pass.md.
// A text cannot yet name `register`: Allegretto's readers do not write it.
// So the rules are read from their text, and registered and asked through
// the kernel's interface.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";

test("the common rules: one carries nothing, one carries what the first argument carries", () => {
  const e = emitted("import rules\nexport nothing = rules.nothing\nexport of_first = rules.of_first\n", "next/ext/lib/rules_use.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  // A rule uses no shipped primitive: it is evaluated with none supplied.
  assert.deepEqual([...e.imports, e.program].flatMap((r) => r.needs), []);
  const k = createKernel();
  for (const r of e.imports) load(k, r, new Map());
  const m = k.current(k.evaluate(k.expression(load(k, e.program, new Map()), [])).value);
  const member = (name: string): Value => k.current(k.evaluate(k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name)![1]).value);
  const call = (fn: Value, ...args: Value[]) => k.expression(fn, args);
  const value = (x: Value) => {
    const r = k.evaluate(x, { steps: 100_000 });
    assert.equal(r.refuted, false, r.refuted ? (k.reasonOf(r.value) ?? "") : "");
    return k.current(r.value);
  };
  const byte = (n: number) => k.bits(Uint8Array.of(n));
  const add = k.primitiveFunction({ purity: "pure", hash: "sha256:" + "1".padStart(64, "0"), name: "add", arity: 2, run: (args, c) => c.bits(Uint8Array.of(c.bitsOf(args[0]).bytes[0] + c.bitsOf(args[1]).bytes[0])) });
  const kept = value(call(k.kernelPrimitive("register"), k.symbolData("kept"), member("of_first")));
  const stays = value(call(k.kernelPrimitive("register"), k.symbolData("stays"), member("nothing")));
  const read = (v: Value, name: string) => k.symbolName(value(call(k.kernelPrimitive("carried"), v, k.symbolData(name), k.symbolData("none"))));
  const both = value(call(stays, call(kept, byte(3), k.symbolData("a")), k.symbolData("b")));
  assert.equal(read(both, "kept"), "a");
  assert.equal(read(both, "stays"), "b");
  const sum = value(call(add, both, byte(1)));
  assert.equal(k.bitsOf(sum).bytes[0], 4);
  assert.equal(read(sum, "kept"), "a");
  assert.equal(read(sum, "stays"), "none");
  // The first argument carries nothing of `kept`: neither does the result.
  assert.equal(read(value(call(add, byte(1), both)), "kept"), "none");
});
