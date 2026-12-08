// What each walk that keeps its own stack reads, and in what order.
//
// Whose: the kernel stream (lane R). Chunk K21 of docs/plans/book-pass.md,
// by the maintainer's rulings of 2026-12-03 on trial B
// (docs/plans/harness-decided-trials.md section 8).
//
// next/kernel/deep-walks.test.ts holds that these walks reach the bottom of
// a value nested deeply. It does not hold which parts a walk reads. The
// workers of trial B put faults into the mended walks, and the tests of
// that day let most of them through. Each test here is small and names the
// part it holds; each was shown to fail with the fault it is for, on a copy
// of the tree.
//
// The walks of next/kernel/core.ts are called there. Those inside the
// machine are reached through `specialize`, in next/ext/walks.test.ts.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCore } from "./core.js";
import { Bits, CellV, Key, Quoted, Struct, Sym, type V } from "./values.js";

const one = (): V => new Bits(new Uint8Array([1]), 8);
const list = (...items: V[]): Struct => new Struct(items.map((v) => [null, v] as const));
/** Something that waits: a name nothing binds. */
const waits = (): V => new Sym("walks.unbound");

// ---- `known` ----------------------------------------------------------------

test("known: a part that waits is found in the first entry, a middle one and the last", () => {
  const core = createCore();
  assert.equal(core.known(list(waits(), one(), one())), false);
  assert.equal(core.known(list(one(), waits(), one())), false);
  assert.equal(core.known(list(one(), one(), waits())), false);
  assert.equal(core.known(list(one(), one(), one())), true);
});

test("known: a part that waits is found in the last entry of a structure that is itself a last entry", () => {
  const core = createCore();
  assert.equal(core.known(list(one(), list(one(), waits()))), false);
  assert.equal(core.known(list(one(), list(one(), list(waits())))), false);
  assert.equal(core.known(list(list(one(), waits()), one())), false);
});

test("known: the entries after a nested structure are still read", () => {
  const core = createCore();
  assert.equal(core.known(list(list(one()), waits())), false);
  assert.equal(core.known(list(list(list(one())), one(), waits())), false);
});

test("known: a structure with one entry and a structure with none", () => {
  const core = createCore();
  assert.equal(core.known(list(waits())), false);
  assert.equal(core.known(list()), true);
  assert.equal(core.known(list(list(), waits())), false);
});

test("known: a structure found known is remembered, and one with a part that waits is not", () => {
  const core = createCore();
  const [inner, outer] = [list(one()), list(one())];
  const whole = list(inner, outer);
  assert.equal(core.known(whole), true);
  assert.equal(core.settled.has(whole) && core.settled.has(inner) && core.settled.has(outer), true);
  const bad = list(one(), waits());
  assert.equal(core.known(bad), false);
  assert.equal(core.settled.has(bad), false);
});

test("known: an evaluated structure is known whatever its entries still need", () => {
  const core = createCore();
  const s = list(one(), waits());
  core.built.add(s);
  assert.equal(core.known(s), true);
});

// ---- `knownInFull` ----------------------------------------------------------

/** A structure marked as evaluated, as the kernel marks one it made. */
const built = (core: ReturnType<typeof createCore>, ...entries: (readonly [V | null, V])[]): Struct => {
  const s = new Struct(entries);
  core.built.add(s);
  return s;
};

test("knownInFull: an entry not yet filled is found in the first entry, a middle one and the last", () => {
  const core = createCore();
  const empty = (): V => new CellV(undefined);
  assert.equal(core.knownInFull(built(core, [null, empty()], [null, one()], [null, one()])), false);
  assert.equal(core.knownInFull(built(core, [null, one()], [null, empty()], [null, one()])), false);
  assert.equal(core.knownInFull(built(core, [null, one()], [null, one()], [null, empty()])), false);
  assert.equal(core.knownInFull(built(core, [null, one()], [null, one()], [null, one()])), true);
});

test("knownInFull: the entries of an evaluated structure inside one are read, to the last", () => {
  const core = createCore();
  const empty = new CellV(undefined);
  assert.equal(core.knownInFull(built(core, [null, one()], [null, built(core, [null, one()], [null, empty])])), false);
  assert.equal(core.knownInFull(built(core, [null, built(core, [null, one()])], [null, empty])), false);
});

test("knownInFull: a structure not evaluated, inside an evaluated one, is not known in full", () => {
  const core = createCore();
  assert.equal(core.knownInFull(built(core, [null, one()], [null, list(one())])), false);
  assert.equal(core.knownInFull(list(one())), false);
});

test("knownInFull: an entry keyed by a key is not read, and such a structure is not remembered", () => {
  const core = createCore();
  const key = new Key("walks", 0);
  const s = built(core, [null, one()], [key, new CellV(undefined)]);
  assert.equal(core.knownInFull(s), true, "what only the key's holder reaches is not handed to a primitive");
  assert.equal(core.settled.has(s), false, "it was not read whole, so it is not remembered as known");
  const plain = built(core, [null, one()], [new Sym("walks.name"), one()]);
  assert.equal(core.knownInFull(plain), true);
  assert.equal(core.settled.has(plain), true);
});

// ---- `asData` ---------------------------------------------------------------

/** A value's shape as text: bits by their first byte, a symbol made data by its name, a structure by its entries in order. */
const shape = (v: V): string => {
  if (v instanceof Bits) return String(v.bytes[0]);
  if (v instanceof Quoted) return `'${v.inner instanceof Sym ? v.inner.fqn : "?"}`;
  if (v instanceof Sym) return `name ${v.fqn}`;
  if (v instanceof Struct) return `[${v.entries.map(([k, e]) => (k instanceof Sym ? `${k.fqn}: ` : "") + shape(e)).join(", ")}]`;
  return "?";
};
const bits = (n: number): V => new Bits(new Uint8Array([n]), 8);

test("asData: every entry is copied, in its order, with its key, at each level", () => {
  const core = createCore();
  const v = new Struct([
    [null, bits(1)],
    [new Sym("a"), new Struct([[null, bits(2)], [new Sym("b"), new Sym("x")], [null, new Struct([[null, bits(3)], [null, new Sym("y")]])]])],
    [null, new Sym("z")],
    [null, bits(4)],
  ]);
  assert.equal(shape(core.asData(v, "the answer")), "[1, a: [2, b: 'x, [3, 'y]], 'z, 4]");
});

test("asData: what is not plain data is refused wherever it sits", () => {
  const core = createCore();
  const bad = new CellV(undefined) as V;
  for (const v of [list(bad, one()), list(one(), bad), list(one(), list(one(), bad)), list(list(bad), one())])
    assert.throws(() => core.asData(v, "the answer"), /the answer is not plain data/);
});
