// Experiments: cases where a large gain from specialization is hoped for.
//
// Whose: the kernel stream (lane R). Chunk K16 of docs/plans/book-pass.md
// section 5; ruled 2026-12-09 (section 7). Each case has three functions
// of one argument: the program as one would write it in general (`spec`,
// which is specialized), and the same written by hand for the one known
// thing (`hand`). The measure is how far the function made has come
// from the program toward the one written by hand, by the maintainer's
// ruling of 2026-12-10:
//
//   (log(made) - log(program)) / (log(hand) - log(program))
//
// It is 0 where the function made is no better than the program and 1
// where it is as good as the one written by hand; logarithms make it a
// measure of proportion, not of difference. Above 1 it is better than
// the hand's. A second measure stands beside steps, by ruling of 2026-12-09:
// depth, the most calls the kernel kept waiting at once. A function that
// calls itself and then adds takes the steps of a loop and a hundred
// times its depth.
//
// For each case one test holds what must hold today: the three answer
// alike. A second, marked to-do, holds what is hoped for: the measure is
// above 0.9, in steps and in depth. Where the one written by hand is no
// better than the program in one of the two, there is nothing to come
// toward: the function made is then only to be no worse than the
// program in that one. A
// to-do test fails today and the suite does not count it; each prints
// its measure. The last test prints the whole table.
//
// A case passes its to-do when the specializer has learnt what the case
// asks of it. The mark is then taken off, in the PR that teaches it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

interface Case {
  /** What the case is, in a few words. */
  readonly what: string;
  /** What it is expected to ask of the specializer. */
  readonly asks: string;
  /** The module's lines. It exports `spec` and `hand`. */
  readonly lines: readonly string[];
  /** The arguments, each an expression of the module's text. */
  readonly given: readonly string[];
  /** Set where the function made is on par already, with what that does and does not show. */
  readonly onPar?: string;
}

const BYTE = "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))";
const SCAN = [
  BYTE,
  "digit(b) => b >= 48 && b < 58",
  "ds(t, at) => if digit(byte(t, at)) then ds(t, at + 1) else at",
  "some(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else 0 - 1",
  "ended(t, at) => if at < 0 then 0 - 1 else if at * 8 == bits.length(t) then 1 else 0 - 1",
  "accepts(r) => if is_failure(r) then 0 - 1 else 1",
];
const LIST = (...xs: number[]): string => xs.reduceRight((t, x) => `{h: ${x}, t: ${t}}`, "[]");

const CASES: Record<string, Case> = {
  float: {
    what: "the engine over a grammar of a floating-point literal, against a scanner written by hand",
    asks: "carrying a use into the branches; learning from a condition; the engine's own text",
    lines: [
      "import engine",
      "import grammar",
      ...SCAN,
      'digits = grammar.run("digits", "09")',
      'float = grammar.grammar(`float, {float: grammar.seq([digits, grammar.opt(grammar.seq([grammar.lit("."), digits])), grammar.opt(grammar.seq([grammar.one("e", "eeEE"), grammar.opt(grammar.one("sign", "++--")), digits])), grammar.end])})',
      "p = engine.prepared(float)",
      "export spec = t => accepts(engine.parses(p, t))",
      "frac(t, at) => if at < 0 then at else if byte(t, at) == 46 then some(t, at + 1) else at",
      "signed(t, at) => if byte(t, at) == 43 || byte(t, at) == 45 then at + 1 else at",
      "expo(t, at) => if at < 0 then at else if byte(t, at) == 101 || byte(t, at) == 69 then some(t, signed(t, at + 1)) else at",
      "export hand = t => ended(t, expo(t, frac(t, some(t, 0))))",
    ],
    given: ['"3.14"', '"12345"', '"1e10"', '"6.02e+23"', '"1."', '"abc"', '""'],
  },
  arithmetic: {
    what: "the engine over sums and products with brackets, against a reader written by hand",
    asks: "the same, and a rule that begins with itself read as a loop",
    lines: [
      "import engine",
      "import grammar",
      ...SCAN,
      'number = grammar.run("number", "09")',
      'arith = grammar.grammar(`all, {all: grammar.seq([grammar.ref(`sum), grammar.end]), sum: grammar.alt([grammar.seq([grammar.ref(`sum), grammar.lit("+"), grammar.ref(`product)]), grammar.ref(`product)]), product: grammar.alt([grammar.seq([grammar.ref(`product), grammar.lit("*"), grammar.ref(`atom)]), grammar.ref(`atom)]), atom: grammar.alt([number, grammar.seq([grammar.lit("("), grammar.ref(`sum), grammar.lit(")")])])})',
      "p = engine.prepared(arith)",
      "export spec = t => accepts(engine.parses(p, t))",
      "atom(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else if byte(t, at) == 40 then closed(t, sum(t, at + 1)) else 0 - 1",
      "closed(t, at) => if at < 0 then at else if byte(t, at) == 41 then at + 1 else 0 - 1",
      "product(t, at) => more_products(t, atom(t, at))",
      "more_products(t, at) => if at < 0 then at else if byte(t, at) == 42 then more_products(t, atom(t, at + 1)) else at",
      "sum(t, at) => more_sums(t, product(t, at))",
      "more_sums(t, at) => if at < 0 then at else if byte(t, at) == 43 then more_sums(t, product(t, at + 1)) else at",
      "export hand = t => ended(t, sum(t, 0))",
    ],
    given: ['"1+2*3"', '"(1+2)*3"', '"12*(3+4*5)+6"', '"1+"', '""'],
  },
  format: {
    what: "a text put together after a known format",
    asks: "nothing new: the format is walked by its parts",
    lines: [
      'fmt(f, a) => if f.k == `end then "" else if f.k == `lit then f.s ++ fmt(f.next, a) else a ++ fmt(f.next, a)',
      'form = {k: `lit, s: "x=", next: {k: `arg, next: {k: `lit, s: ", again ", next: {k: `arg, next: {k: `end}}}}}',
      "export spec = a => fmt(form, a)",
      'export hand = a => "x=" ++ a ++ ", again " ++ a',
    ],
    given: ['"7"', '"seventy"', '""'],
    onPar: "by the measure of 2026-12-10 it is: 0.91 in steps, 1.00 in depth",
  },
  interpreter: {
    what: "a small language with a loop, run on a known program and an unknown number",
    asks: "nothing new for the straight part; the loop is a specialized instance",
    lines: [
      "run(p, x) => if p.k == `end then x else if p.k == `add then run(p.next, x + p.n) else if p.k == `mul then run(p.next, x * p.n) else if x < p.limit then run(p, run(p.body, x)) else run(p.next, x)",
      "prog = {k: `while, limit: 100, body: {k: `add, n: 3, next: {k: `mul, n: 2, next: {k: `end}}}, next: {k: `add, n: 1, next: {k: `end}}}",
      "export spec = x => run(prog, x)",
      "loop(x) => if x < 100 then loop((x + 3) * 2) else x + 1",
      "export hand = x => loop(x)",
    ],
    given: ["1", "5", "200"],
    onPar: "since 2026-12-05 a specialized instance that does not come to call itself is written in where it is called: the two straight parts of the program are in the loop, as the hand wrote them",
  },
  shape: {
    what: "a structure compared, entry by entry, with one that is known",
    asks: "a number worked out anew that is bounded by a known count",
    lines: [
      "alike(a, b, i) => i == count(a) || (get(a, key(a, i)) == get(b, key(a, i)) && alike(a, b, i + 1))",
      "model = {x: 1, y: 2, z: 3}",
      "export spec = r => alike(model, r, 0)",
      "export hand = r => r.x == 1 && r.y == 2 && r.z == 3",
    ],
    given: ["{x: 1, y: 2, z: 3}", "{x: 1, y: 5, z: 3}", "{x: 0, y: 2, z: 3}"],
  },
  handed: {
    what: "two known functions each applied to every item of a list, and the items added up",
    asks: "a function written in place handed on; two passes over a list made one",
    lines: [
      "map(f, l) => if count(l) == 0 then [] else {h: f(l.h), t: map(f, l.t)}",
      "total(l) => if count(l) == 0 then 0 else l.h + total(l.t)",
      "export spec = l => total(map(x => x * 2, map(x => x + 1, l)))",
      "go(l) => if count(l) == 0 then 0 else (l.h + 1) * 2 + go(l.t)",
      "export hand = l => go(l)",
    ],
    given: [LIST(1, 2, 3), LIST(5, 4, 3, 2, 1, 0, 9, 8), "[]"],
  },
  running_total: {
    what: "a sum that calls itself and then adds, against a loop with a running total",
    asks: "a proved law: that adding is associative",
    lines: ["sum_to(n) => if n == 0 then 0 else n + sum_to(n - 1)", "export spec = n => sum_to(n)", "acc(n, s) => if n == 0 then s else acc(n - 1, s + n)", "export hand = n => acc(n, 0)"],
    given: ["10", "100"],
  },
  fib: {
    what: "the Fibonacci numbers as first written, against a loop",
    asks: "remembering results, and the arithmetic relation between neighbouring calls",
    lines: ["fib(n) => if n < 2 then n else fib(n - 1) + fib(n - 2)", "export spec = n => fib(n)", "step(n, a, b) => if n == 0 then a else step(n - 1, b, a + b)", "export hand = n => step(n, 0, 1)"],
    given: ["10", "15"],
  },
  condition: {
    what: "a test made again inside the branch where it is already decided",
    asks: "learning from a condition",
    lines: [BYTE, "export spec = t => if byte(t, 0) == 47 then (if byte(t, 0) == 47 then 1 else 2) else (if byte(t, 0) == 47 then 3 else 4)", "export hand = t => if byte(t, 0) == 47 then 1 else 4"],
    given: ['"/"', '"x"', '""'],
    onPar: "since 2026-12-09 a branch knows how its condition came out. The function made does better than the one written by hand: where the test held, the byte is known and is not read again",
  },
  into_branches: {
    what: "a result of one of two known shapes, tested by the caller",
    asks: "carrying a use into the branches of what it uses",
    lines: [
      BYTE,
      "found(t) => if byte(t, 0) == 47 then {ok: true, at: 1} else {ok: false, at: 0}",
      "after(r) => if r.ok then r.at + 10 else 0 - 1",
      "export spec = t => after(found(t))",
      "export hand = t => if byte(t, 0) == 47 then 11 else 0 - 1",
    ],
    given: ['"/"', '"x"', '""'],    onPar: "since 2026-12-05 a use of a choice between two known values is carried into its branches. The function made takes fewer steps than the one written by hand: the call that reads the byte is written in, and `0 - 1` is worked out",
  },
  identity: {
    what: "arithmetic that comes to nothing once a number is known",
    asks: "arithmetic identities",
    lines: ["moved(at, by, scale) => (at + by - by) * scale", "export spec = at => moved(at, 0, 1)", "export hand = at => at"],
    given: ["0", "7", "1000"],
  },
  joined: {
    what: "one byte read by four tests",
    asks: "equal expressions joined",
    lines: [
      BYTE,
      "export spec = t => if byte(t, 0) == 10 then 1 else if byte(t, 0) == 11 then 2 else if byte(t, 0) == 12 then 4 else if byte(t, 0) == 13 then 5 else 3",
      "pick(b) => if b == 10 then 1 else if b == 11 then 2 else if b == 12 then 4 else if b == 13 then 5 else 3",
      "export hand = t => pick(byte(t, 0))",
    ],
    given: ['"x"', '""'],
    onPar: "since 2026-12-05 equal expressions left in one body are one value: the byte is read once. The function made takes fewer steps than the one written by hand, and is as deep",
  },
  known_in_part: {
    what: "rules found by name in a structure that also holds the text, as the engine's context does",
    asks: "structures known in shape and unknown in parts",
    lines: [
      BYTE,
      "named(c, name, at) => step(c, get(c.rules, name), at)",
      "step(c, p, at) => if p.k == `end then at else if byte(c.text, at) == p.b then named(c, p.then, at + 1) else 0 - 1",
      "rules = {first: {k: `b, b: 47, then: `second}, second: {k: `b, b: 47, then: `third}, third: {k: `b, b: 32, then: `last}, last: {k: `end}}",
      "export spec = t => named({text: t, rules: rules}, `first, 0)",
      "export hand = t => if byte(t, 0) == 47 then (if byte(t, 1) == 47 then (if byte(t, 2) == 32 then 3 else 0 - 1) else 0 - 1) else 0 - 1",
    ],
    given: ['"// x"', '"//x"', '"/"', '""'],
  },
};
type Name = keyof typeof CASES;

interface Measured {
  /** False when `specialize` did not end in its budget. */
  readonly ends: boolean;
  /** True when the program, the function made and the one written by hand answer alike on every argument. */
  readonly alike: boolean;
  /** Steps over the arguments: the program, the function made, the one written by hand. */
  readonly program: number;
  readonly made: number;
  readonly hand: number;
  /** The steps `specialize` took. */
  readonly specializing: number;
  /** The deepest any one argument took each: the program, the function made, the one written by hand. */
  readonly depths: readonly [number, number, number];
}

const BUDGET = 3_000_000;
const measured = new Map<Name, Measured>();

const measure = (name: Name): Measured => {
  const before = measured.get(name);
  if (before !== undefined) return before;
  const c = CASES[name];
  const text = ["capability output", ...c.lines, ...c.given.map((g, i) => `export given_${i} = ${g}`), ""].join("\n");
  const e = emitted(text, `next/ext/lib/experiment_${name}.alg`);
  if ("findings" in e) throw new Error(`${name}: ${e.findings.join("; ")}`);
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const d of e.imports) load(k, d, prims);
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (n: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === n)![1];
  const [spec, hand] = [member("spec"), member("hand")];
  const given = c.given.map((_, i) => member(`given_${i}`));
  const answer = (f: Value, a: Value): { text: string; steps: number; depth: number } => {
    const r = k.evaluate(k.expression(f, [a]), { steps: 1e8 });
    const v = k.current(r.value);
    return { text: k.kind(v) === "bits" ? `${k.bitsOf(v).bitLength}:${Buffer.from(k.bitsOf(v).bytes).toString("hex")}` : `not a value (${r.ended}, ${k.kind(v)})`, steps: r.steps, depth: r.depth ?? 0 };
  };
  // What a program works out once, whoever asks, is worked out before the count: a grammar prepared, for one.
  for (const a of given) answer(spec, a);
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, BUDGET);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [spec, k.bits(b)]), { steps: BUDGET * 10 });
  const ends = k.kind(k.current(done.value)) === "composed-function";
  let [alike, program, made, handSteps] = [true, 0, 0, 0];
  const depths: [number, number, number] = [0, 0, 0];
  for (const a of given) {
    const [p, h] = [answer(spec, a), answer(hand, a)];
    const s = ends ? answer(done.value, a) : { text: p.text, steps: 0, depth: 0 };
    [p.depth, s.depth, h.depth].forEach((d, i) => (depths[i] = Math.max(depths[i], d)));
    alike &&= p.text === h.text && p.text === s.text && !p.text.startsWith("not");
    program += p.steps;
    handSteps += h.steps;
    made += s.steps;
  }
  const r = { ends, alike, program, made, hand: handSteps, specializing: done.steps, depths };
  measured.set(name, r);
  return r;
};

/** How far `made` has come from `program` toward `hand`: 0 none of the way, 1 all of it. Nothing where the hand's is no better than the program's. */
const toward = (program: number, made: number, hand: number): number | undefined => (hand >= program ? undefined : (Math.log(made) - Math.log(program)) / (Math.log(hand) - Math.log(program)));
const scores = (m: Measured): { steps: number | undefined; depth: number | undefined } => ({ steps: toward(m.program, m.made, m.hand), depth: toward(m.depths[0], m.depths[1], m.depths[2]) });
const written = (x: number | undefined): string => (x === undefined ? "  --" : x.toFixed(2));
/**
 * On par: above 0.9 where there is something to come toward, and otherwise no worse than the program in steps. In
 * depth, where the hand's is no better than the program's, no deeper than the hand's (ruled 2026-12-05; before, no
 * deeper than the program's).
 */
const onPar = (m: Measured): boolean => {
  const s = scores(m);
  return (s.steps === undefined ? m.made <= m.program : s.steps > 0.9) && (s.depth === undefined ? m.depths[1] <= m.depths[2] : s.depth > 0.9);
};
const shown = (m: Measured): string =>
  m.ends ? `steps: the program ${m.program}, made ${m.made}, by hand ${m.hand}, score ${written(scores(m).steps)}; depth: ${m.depths.join(", ")}, score ${written(scores(m).depth)}; ${m.specializing} steps to specialize` : `does not end in ${m.specializing} steps`;

for (const name of Object.keys(CASES)) {
  test(`${name}: the program, the function made and the one written by hand answer alike`, (t) => {
    const m = measure(name);
    t.diagnostic(shown(m));
    assert.ok(m.ends, shown(m));
    assert.ok(m.alike, "the three do not answer alike");
    assert.ok(m.hand <= m.program, "the one written by hand is to be no slower than the program");
  });
  test(`${name}: the function made is on par with the one written by hand`, CASES[name].onPar === undefined ? { todo: `hoped for; asks: ${CASES[name].asks}` } : {}, (t) => {
    const m = measure(name);
    t.diagnostic(shown(m));
    assert.ok(m.ends && m.alike && onPar(m), shown(m));
  });
}

test("the table of the experiments", (t) => {
  for (const name of Object.keys(CASES)) {
    const m = measure(name);
    t.diagnostic(`${name.padEnd(14)} program ${String(m.program).padStart(8)}  made ${String(m.made).padStart(8)}  hand ${String(m.hand).padStart(7)}  score ${written(scores(m).steps)}  depth ${m.depths.map((d) => String(d).padStart(5)).join(" ")}  score ${written(scores(m).depth)}  ${CASES[name].what}`);
  }
});
