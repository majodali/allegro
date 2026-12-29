// Putting arguments in place of parameters skips what holds none of them.
//
// The function is `substitute` of
// next/kernel/core.ts, which the kernel applies a function by.
//
// What a call gives does not change, and neither do its steps, so the tests
// here count how often a part is looked into: a structure whose entries say
// each time they are read.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCore } from "./core.js";
import { Bits, Expr, Fn, Lazy, NameRef, Param, ScopeV, Struct, type V } from "./values.js";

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
  // Once, to work out its span, and not at each of the five.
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

// ---- Putting arguments in and
// tying names keep stacks of their own. What they do besides the walk is held here: a part met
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

// An argument put off is evaluated far more often than it is read unevaluated. Tying copies the
// expression, so the copy is made only for the reader (measured on one build of the
// records: tying arguments was 27% of what the build allocated).
test("an expression put off is held as written: evaluated it is not tied, and read unevaluated it is tied once", () => {
  const core = createCore();
  const scope = new ScopeV(undefined);
  const x = core.intern("core.put_off");
  const head = number(0);
  const written = new Expr(head, [x, number(1)]);
  let ties = 0;
  const tying = (v: V, s: ScopeV): V => {
    ties++;
    return core.tie(v, s, new Map());
  };
  const l = new Lazy(written, scope);
  l.untied = tying;
  // The one who evaluates reads it as written.
  assert.equal(l.written, written);
  assert.equal(ties, 0);
  // The one who reads it unevaluated gets it tied to its scope, once.
  const read = l.value as Expr;
  assert.ok(read.args[0] instanceof NameRef && read.args[0].scope === scope && read.args[0].sym === x);
  assert.equal(l.value, read);
  assert.equal(l.written, read);
  assert.equal(ties, 1);
  // A value written into it is the value: nothing is tied after.
  const other = new Lazy(written, scope);
  other.untied = tying;
  other.value = number(5);
  assert.equal(other.untied, undefined);
  assert.equal(other.value, other.written);
  assert.equal(ties, 1);
});

// ---- The digest of a module is kept ------------------------------------------

/** The kernel's claim of a value, and a function that holds the claim and a part. */
const claimed = (core: ReturnType<typeof createCore>, part: V): { f: Fn; claim: Expr } => {
  const claim = new Expr(core.kernelPrims.get("claim") as V, [number(1)]);
  return { claim, f: new Fn([new Param("x")], new Struct([[null, claim], [null, part]])) };
};

test("a module is gone through once for the keys of its claims, however many are asked for", () => {
  const core = createCore();
  const part = new Counted([[null, number(2)]]);
  const { f, claim } = claimed(core, part);
  const first = core.claimKey(claim, f, []);
  const { reads } = part;
  // Each key looks for the claim in the function, which reads the part once. It does not read it for the digest again.
  assert.equal(core.claimKey(claim, f, []), first);
  assert.equal(part.reads - reads, reads - 1);
});

test("the digest of a module that holds a value put off is not kept: its content may be another later", () => {
  const core = createCore();
  const later = new Lazy(number(2), new ScopeV(undefined));
  const { f, claim } = claimed(core, new Struct([[null, later]]));
  const before = core.claimKey(claim, f, []);
  later.value = number(3);
  assert.notEqual(core.claimKey(claim, f, []), before);
});
