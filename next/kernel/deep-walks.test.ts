// The kernel's remaining walks keep stacks of their own: the oracle of
// trial B.
//
// Whose: the kernel stream (lane R). Chunk B0 of
// docs/plans/harness-decided-trials.md section 10; outside the trial's
// boundary. A worker of the trial does not change this file.
//
// Each test reaches one walk that calls itself once for each level of what
// it walks, with a value nested DEEP levels. Each is marked to do until its
// walk is mended, so the suite does not count it;
// `npx tsx next/kernel/deep-walks-score.ts` does. A mark is removed by the
// chunk that mends the walk, and by nothing else.
//
// The walks of next/kernel/core.ts are called there, as
// next/kernel/deep.test.ts calls the others: both kernels take them from
// the core. The walks of next/kernel/machine.ts are inside the machine and
// are reached through `specialize`, on the machine kernel: one here, built
// through the kernel's interface, and the others in
// next/ext/deep-walks.test.ts, whose programs are written as texts.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCore } from "./core.js";
import { createMachine } from "./machine.js";
import { Bits, Quoted, Struct, Sym, type V } from "./values.js";

const DEEP = 100_000;
const TODO = { todo: "trial B" };
const one = (): V => new Bits(new Uint8Array([1]), 8);

/** A structure nested in its last entry, `levels` deep, with `leaf` at the bottom. */
const nested = (leaf: V, levels = DEEP): V => {
  let v = leaf;
  for (let i = 0; i < levels; i++) v = new Struct([[null, one()], [null, v]]);
  return v;
};
/** What sits at the bottom of such a structure, and how many levels were stepped through. */
const bottom = (v: V): { leaf: V; levels: number } => {
  let levels = 0;
  while (v instanceof Struct) {
    v = v.entries[1][1];
    levels++;
  }
  return { leaf: v, levels };
};

// ---- The core's walks -----------------------------------------------------

test(`a structure nested ${DEEP} levels, with nothing in it that waits, is known`, TODO, () => {
  const core = createCore();
  assert.equal(core.known(nested(one())), true);
});

test(`a structure nested ${DEEP} levels with a name at the bottom is not known`, TODO, () => {
  const core = createCore();
  assert.equal(core.known(nested(new Sym("deep.unbound"))), false);
});

test(`plain data nested ${DEEP} levels is made safe to hand on, its symbol at the bottom made data`, TODO, () => {
  const core = createCore();
  const made = bottom(core.asData(nested(new Sym("deep.name")), "the answer"));
  assert.equal(made.levels, DEEP);
  assert.ok(made.leaf instanceof Quoted);
});

test(`a structure nested ${DEEP} levels, every level evaluated, is known in full, as a primitive needs it`, TODO, () => {
  const core = createCore();
  let v: V = one();
  for (let i = 0; i < DEEP; i++) {
    v = new Struct([[null, v]]);
    core.built.add(v);
  }
  assert.equal(core.knownInFull(v), true);
  assert.equal(core.settled.has(v as Struct), true, "and is remembered as known");
});

// ---- The specializer's walks ----------------------------------------------

/** A budget of steps, as `specialize` reads one. */
const steps = (k: ReturnType<typeof createMachine>, n: number) => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n);
  return k.bits(b);
};

test(`a function written in a body that is specialized, its own body nested ${DEEP} levels, is looked through for what it holds`, TODO, () => {
  const k = createMachine();
  let body = k.bits(new Uint8Array([1]));
  for (let i = 0; i < DEEP; i++) body = k.expression(k.kernelPrimitive("kind"), [body]);
  const f = k.composedFunction([k.param("x")], k.composedFunction([], body));
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, steps(k, 1_000_000)]), { steps: 10_000_000 });
  assert.equal(k.kind(k.current(done.value)), "composed-function", "the answer is a function, not the failure `limit`");
});
