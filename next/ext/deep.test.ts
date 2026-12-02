// A function nested deep is saved, loaded and run.
//
// Whose: the kernel stream (lane R). B-207 (the walks over an expression made
// iterative) of docs/backlog.md. The walks of next/kernel/core.ts are tested
// one by one in next/kernel/deep.test.ts; here the saver of next/ext/save.ts
// is, and with it the whole path a program takes: described, recorded, read
// back, made a module, and run.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createKernel } from "../kernel/create.js";
import { load } from "../kernel/saved-program.js";
import { save } from "./save.js";

const DEEP = 100_000;

test(`a function whose body is nested ${DEEP} deep is saved, loaded and run`, () => {
  const k = createKernel();
  const p = k.param("p");
  const one = k.bits(new Uint8Array([1]));
  // if same(1, 1) then (the next level) else 1, a hundred thousand times over the parameter.
  let body = p;
  for (let i = 0; i < DEEP; i++) body = k.expression(k.kernelPrimitive("if"), [k.expression(k.kernelPrimitive("same"), [one, one]), body, one]);
  const saved = save(k, k.composedFunction([p], body), 0, [{ role: "input", name: "x" }], () => undefined);
  assert.ok(saved.nodes.length > DEEP * 3, `${saved.nodes.length} nodes`);
  // The record is a flat list: it is written and read as text with nothing nested.
  const again = createKernel();
  const loaded = load(again, JSON.parse(JSON.stringify(saved)), new Map());
  const r = again.evaluate(again.expression(loaded, [again.bits(new Uint8Array([7]))]), { steps: 10_000_000 });
  assert.equal(r.ended, "complete");
  assert.deepEqual([...again.bitsOf(again.current(r.value)).bytes], [7]);
});
