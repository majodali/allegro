// The walks over an expression keep stacks of their own.
//
// Whose: the kernel stream (lane R). B-207 (the walks over an expression made
// iterative) of docs/backlog.md: "each walks with a stack of its own, on both
// kernels, and a test nests an expression 100,000 deep through each."
//
// Both kernels take these walks from next/kernel/core.ts, so the tests call
// them there. A value is nested four ways: in an argument, in the place of
// the function called, in a structure's entry, and as a function's body.
// Before, each walk called itself once a level and failed on the host's
// stack at some thousands of levels.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCore } from "./core.js";
import { Bits, Expr, Fn, Lazy, NameRef, Param, ScopeV, Struct, Sym, type V } from "./values.js";

const DEEP = 100_000;
const number = (n: number): V => new Bits(new Uint8Array([n]), 8);

/** The four ways a value is nested one level, each with how to step back in. */
const SHAPES: { name: string; wrap: (inner: V, head: V) => V; inner: (outer: V) => V }[] = [
  { name: "in an argument", wrap: (inner, head) => new Expr(head, [inner]), inner: (o) => (o as Expr).args[0] },
  { name: "in the place of the function called", wrap: (inner) => new Expr(inner, [number(1)]), inner: (o) => (o as Expr).fn },
  { name: "in a structure's entry", wrap: (inner) => new Struct([[null, number(1)], [null, inner]]), inner: (o) => (o as Struct).entries[1][1] },
  { name: "as a function's body", wrap: (inner) => new Fn([new Param("q")], inner), inner: (o) => (o as Fn).body },
];
const nest = (shape: (typeof SHAPES)[number], leaf: V, head: V, levels = DEEP): V => {
  let v = leaf;
  for (let i = 0; i < levels; i++) v = shape.wrap(v, head);
  return v;
};
/** What sits at the bottom, and how many levels were stepped through. */
const bottom = (shape: (typeof SHAPES)[number], v: V): { leaf: V; levels: number } => {
  let levels = 0;
  while (v instanceof Expr || v instanceof Struct || v instanceof Fn) {
    v = shape.inner(v);
    levels++;
  }
  return { leaf: v, levels };
};

for (const shape of SHAPES) {
  test(`an argument is put in place of a parameter ${DEEP} levels down, nested ${shape.name}`, () => {
    const core = createCore();
    const p = new Param("p");
    const made = core.substitute(nest(shape, p, core.kernelPrims.get("then") as V), new Map([[p, number(7)]]), new Map());
    const at = bottom(shape, made);
    assert.equal(at.levels, DEEP);
    assert.ok(at.leaf instanceof Bits && at.leaf.bytes[0] === 7);
  });

  test(`a name is tied to a scope ${DEEP} levels down, nested ${shape.name}`, () => {
    const core = createCore();
    const x = core.intern("deep.x");
    const made = core.tie(nest(shape, x, core.kernelPrims.get("then") as V), new ScopeV(undefined), new Map());
    const at = bottom(shape, made);
    assert.equal(at.levels, DEEP);
    assert.ok(at.leaf instanceof NameRef && at.leaf.sym === x);
  });

  test(`a free name is found, and supplied with a value, ${DEEP} levels down, nested ${shape.name}`, () => {
    const core = createCore();
    const x = core.intern("deep.x");
    const whole = nest(shape, x, core.kernelPrims.get("then") as V);
    assert.deepEqual(core.freeNames(whole, new Set(), [], new Map()), [x]);
    const at = bottom(shape, core.supply(whole, new Map<Sym, V>([[x, number(9)]]), new Set()));
    assert.equal(at.levels, DEEP);
    assert.ok(at.leaf instanceof Bits && at.leaf.bytes[0] === 9);
  });

  test(`the content of a value nested ${DEEP} levels ${shape.name} is its own, and every part is marked`, () => {
    const core = createCore();
    const head = core.kernelPrims.get("then") as V;
    const [a, b, c] = [nest(shape, number(1), head), nest(shape, number(1), head), nest(shape, number(2), head)];
    const digest = (v: V): string => core.contentOf(v, [], new Map()).digest;
    assert.equal(digest(a), digest(b));
    assert.notEqual(digest(a), digest(c));
    core.markAll(a, "deep", undefined, new Set());
    let v = a;
    let marked = 0;
    while (v instanceof Expr || v instanceof Struct || v instanceof Fn) {
      if (v.owner?.module === "deep") marked++;
      v = shape.inner(v);
    }
    assert.equal(marked, DEEP);
    // To another module the whole is a part it is not shown: the walk that lists the parameters it mentions goes to the bottom too.
    assert.ok(core.describe(a, [], "another") instanceof Struct);
  });

  test(`a value nested ${DEEP} levels ${shape.name} is described, and made a body`, () => {
    const core = createCore();
    const head = core.kernelPrims.get("then") as V;
    // A value evaluated when needed sits at the bottom, used once: as a body it is written where it is used.
    const waits = new Lazy(number(5), new ScopeV(undefined));
    const body = core.asBody(nest(shape, waits, head));
    const at = bottom(shape, body);
    assert.equal(at.levels, DEEP);
    assert.ok(at.leaf instanceof Bits && at.leaf.bytes[0] === 5);
    // The description is nested as deep as what it describes.
    for (const described of [core.describe(body, [], undefined), core.describeWhole(new Fn([new Param("p")], body), undefined)]) {
      let deepest = 0;
      const stack: [V, number][] = [[described, 0]];
      while (stack.length > 0) {
        const [d, depth] = stack.pop() as [V, number];
        if (depth > deepest) deepest = depth;
        if (d instanceof Struct) for (const [, e] of d.entries) stack.push([e, depth + 1]);
      }
      assert.ok(deepest >= DEEP, `the description is ${deepest} levels deep`);
    }
  });

  test(`the functions around a part ${DEEP} levels down are found, nested ${shape.name}`, () => {
    const core = createCore();
    const target = new Expr(core.kernelPrims.get("then") as V, [number(1), number(2)]);
    const around = new Fn([new Param("p")], nest(shape, target, core.kernelPrims.get("then") as V));
    const found = core.enclosing(target, around, [], new Set());
    assert.equal(found?.[0], around);
    assert.equal(found?.length, shape.name === "as a function's body" ? DEEP + 1 : 1);
  });
}

test(`values evaluated when needed, each holding the next ${DEEP} times over, are walked to the last`, () => {
  const core = createCore();
  const scope = new ScopeV(undefined);
  const x = core.intern("deep.x");
  let v: V = x;
  for (let i = 0; i < DEEP; i++) v = new Lazy(v, scope);
  assert.deepEqual(core.freeNames(v, new Set(), [], new Map()), [x]);
  assert.equal(core.asBody(v), x);
  assert.ok(core.describe(v, [], undefined) instanceof Struct);
});
