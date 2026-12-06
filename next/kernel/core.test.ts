// Putting arguments in place of parameters skips what holds none of them.
//
// Whose: the kernel stream (lane R). Chunk K16 of docs/plans/book-pass.md
// section 7, the remedy ruled on 2026-12-11. The function is `substitute` of
// next/kernel/core.ts, which both kernels apply a function by.
//
// What a call gives does not change, and neither do its steps, so the tests
// here count how often a part is looked into: a structure whose entries say
// each time they are read.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCore } from "./core.js";
import { Bits, Deferred, Expr, Fn, Param, ScopeV, Struct, type V } from "./values.js";

/** A structure that counts the readings of its entries. */
class Counted extends Struct {
  reads = 0;
  override get entries(): ReadonlyArray<readonly [V | null, V]> {
    this.reads++;
    return super.entries;
  }
}

const number = (n: number): V => new Bits(new Uint8Array([n]), 8);

test("a part of a body that holds no parameter is looked into once, however often the function is applied", () => {
  const { substitute } = createCore();
  const p = new Param("p");
  const known = new Counted([[null, number(1)], [null, new Expr(number(2), [number(3)])]]);
  const body = new Expr(number(0), [p, known]);
  for (let i = 0; i < 5; i++) {
    const made = substitute(body, new Map([[p, number(i)]]), new Map()) as Expr;
    assert.notEqual(made, body);
    assert.equal(made.args[0] instanceof Bits && made.args[0].bytes[0], i);
    assert.equal(made.args[1], known);
  }
  // Once, to work out its span. Before the remedy it was read at each of the five.
  assert.equal(known.reads, 1);
});

test("a part that holds a parameter of another function, made later, is not looked into either", () => {
  const { substitute } = createCore();
  const p = new Param("p");
  const q = new Param("q");
  const inner = new Counted([[null, q]]);
  const body = new Expr(number(0), [p, new Fn([q], inner)]);
  for (let i = 0; i < 3; i++) substitute(body, new Map([[p, number(i)]]), new Map());
  assert.equal(inner.reads, 1);
});

test("a part that holds the parameter is walked, and the argument is put in each time", () => {
  const { substitute } = createCore();
  const before = new Param("before");
  const p = new Param("p");
  const after = new Param("after");
  // The parameter sits between two others by number, as a key and as a value, under a function of its own.
  const holds = new Counted([[null, before], [p, number(7)], [null, new Fn([after], new Expr(after, [p]))]]);
  for (let i = 0; i < 3; i++) {
    const made = substitute(holds, new Map([[p, number(i)]]), new Map()) as Struct;
    assert.notEqual(made, holds);
    const [first, second, third] = made.entries;
    assert.equal(first[1], before);
    assert.equal(second[0] instanceof Bits && second[0].bytes[0], i);
    const inner = (third[1] as Fn).body as Expr;
    assert.equal(inner.fn, after);
    assert.equal(inner.args[0] instanceof Bits && inner.args[0].bytes[0], i);
  }
  // Its span, and then each of the three walks, which read the entries more than once.
  assert.ok(holds.reads >= 4, `${holds.reads} readings`);
});

test("what an argument brings in is spanned anew: a parameter it holds is replaced by a later application", () => {
  const { substitute } = createCore();
  const late = new Param("late");
  const p = new Param("p");
  const body = new Expr(number(0), [p]);
  // The argument holds a parameter with a number below the body's own.
  const first = substitute(body, new Map([[p, new Expr(number(1), [late])]]), new Map()) as Expr;
  const second = substitute(first, new Map([[late, number(9)]]), new Map()) as Expr;
  const arg = second.args[0] as Expr;
  assert.equal(arg.args[0] instanceof Bits && arg.args[0].bytes[0], 9);
});

test("a parameter is found in each place it can sit alone: called, an argument, a key, a value, a function's body", () => {
  const { substitute } = createCore();
  const p = new Param("p");
  const nine = number(9);
  const put = (v: V): V => substitute(v, new Map([[p, nine]]), new Map());
  assert.equal((put(new Expr(p, [number(1)])) as Expr).fn, nine);
  assert.equal((put(new Expr(number(1), [number(2), p])) as Expr).args[1], nine);
  assert.equal((put(new Struct([[p, number(1)]])) as Struct).entries[0][0], nine);
  assert.equal((put(new Struct([[null, number(1)], [null, p]])) as Struct).entries[1][1], nine);
  assert.equal((put(new Fn([], p)) as Fn).body, nine);
  // And beneath two levels of each.
  assert.equal((((put(new Fn([], new Struct([[null, new Expr(number(1), [p])]]))) as Fn).body as Struct).entries[0][1] as Expr).args[0], nine);
});

test("of several parameters replaced at once, the least and the greatest by number are both found", () => {
  const { substitute } = createCore();
  const [a, b, c] = [new Param("a"), new Param("b"), new Param("c")];
  const env = new Map<Param, V>([[b, number(2)], [c, number(3)], [a, number(1)]]);
  for (const [p, n] of [[a, 1], [b, 2], [c, 3]] as const) {
    const made = substitute(new Expr(number(0), [p]), env, new Map()) as Expr;
    assert.equal(made.args[0] instanceof Bits && made.args[0].bytes[0], n);
  }
});

// ---- B-207 (the walks over an expression made iterative), 2026-12-12. Putting arguments in and
// tying names keep stacks of their own. What they did besides the walk is held here: a part met
// twice is walked once and stays one part, and a function is finished where it was.

test("a part that is in a body twice is one part in what is made: arguments put in, and names tied", () => {
  const core = createCore();
  const head = core.kernelPrims.get("then") as V;
  const p = new Param("p");
  const twice = new Expr(head, [p, number(1)]);
  const made = core.substitute(new Expr(head, [twice, twice]), new Map([[p, number(7)]]), new Map()) as Expr;
  assert.notEqual(made.args[0], twice);
  assert.equal(made.args[0], made.args[1]);
  const x = core.intern("core.x");
  const named = new Expr(head, [x, number(1)]);
  const tied = core.tie(new Expr(head, [named, named]), new ScopeV(undefined), new Map()) as Expr;
  assert.notEqual(tied.args[0], named);
  assert.equal(tied.args[0], tied.args[1]);
});

test("a function that was finished is finished after arguments are put in; one tied is finished unless a block's names are still to tie", () => {
  const core = createCore();
  const p = new Param("p");
  const finished = new Fn([new Param("q")], p);
  core.settled.add(finished);
  const made = core.substitute(finished, new Map([[p, number(7)]]), new Map());
  assert.notEqual(made, finished);
  assert.ok(core.settled.has(made as Fn));
  const open = new Fn([new Param("q")], p);
  assert.ok(!core.settled.has(core.substitute(open, new Map([[p, number(7)]]), new Map()) as Fn));
  const x = core.intern("core.x");
  const y = core.intern("core.y");
  const scope = new ScopeV(undefined);
  assert.ok(core.settled.has(core.tie(new Fn([new Param("q")], x), scope, new Map()) as Fn));
  assert.ok(!core.settled.has(core.tie(new Fn([new Param("q")], x), scope, new Map(), new Set([y])) as Fn));
});

test("asked to, the arguments are not put into the branches of a choice, and are put in when a branch is taken", () => {
  const { substitute, kernelPrims } = createCore();
  const IF = kernelPrims.get("if") as V;
  const p = new Param("p");
  const [yes, no] = [new Expr(number(7), [p]), new Expr(number(8), [p])];
  const body = new Expr(IF, [new Expr(number(6), [p]), yes, no]);
  const env = new Map([[p, number(1)]]);
  const made = substitute(body, env, new Map(), true) as Expr;
  // The condition is needed at once, and has its argument.
  assert.equal((made.args[0] as Expr).args[0], env.get(p));
  // Each branch is left as written, with the arguments beside it.
  for (const [i, written] of [[1, yes], [2, no]] as const) {
    const left = made.args[i] as unknown;
    assert.ok(left instanceof Deferred, "the branch is left for later");
    assert.equal(left.body, written);
    assert.equal((substitute(left.body, left.env, new Map(), true) as Expr).args[0], env.get(p));
  }
  // Not asked to, they are put in at once, as before.
  const eager = substitute(body, env, new Map()) as Expr;
  assert.equal((eager.args[1] as Expr).args[0], env.get(p));
  // A choice inside a structure is not left: a structure's entries are read by more than the evaluator.
  const held = substitute(new Expr(number(5), [new Struct([[null, body]])]), env, new Map(), true) as Expr;
  const inner = (held.args[0] as Struct).entries[0][1] as Expr;
  assert.ok(inner.args[1] instanceof Expr);
  // Nor where the body itself is a structure.
  const whole = substitute(new Struct([[null, body]]), env, new Map(), true) as Struct;
  assert.ok((whole.entries[0][1] as Expr).args[1] instanceof Expr);
});

test("a function's own parameters are never put into it: what is put in from outside leaves them be", () => {
  const { substitute } = createCore();
  const [p, q] = [new Param("p"), new Param("q")];
  const own = new Fn([p], new Expr(number(6), [p, q]));
  // Its own parameter is among those given: the function is left whole, as a function handed to itself is.
  assert.equal(substitute(own, new Map([[p, number(1)], [q, number(2)]]), new Map()), own);
  // Another function's parameter is put in.
  const made = substitute(own, new Map([[q, number(2)]]), new Map()) as Fn;
  assert.notEqual(made, own);
  assert.deepEqual((made.body as Expr).args, [p, number(2)]);
});
