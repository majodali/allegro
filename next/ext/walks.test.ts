// What the specializer's walks read: the parts trial B's tests did not hold.
//
// Whose: the kernel stream (lane R). Chunk K21 of docs/plans/book-pass.md,
// by the maintainer's rulings of 2026-12-03 on trial B
// (docs/plans/harness-decided-trials.md section 8). The core's walks are in
// next/kernel/walks.test.ts.
//
// The walks of next/kernel/machine-rules.ts and
// next/kernel/machine-specializer.ts are inside the machine, so each is
// reached through `specialize` with a small program. A walk that reads a
// part wrongly shows in one of two ways. Either the function made answers
// wrongly, or it is made knowing less and a run of it takes more steps.
// Each test names the walk and the part it holds, and each was shown to
// fail with that part's fault put into a copy of the tree. The steps a test
// holds are written beside what the fault gave.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createMachine } from "../kernel/machine.js";
import type { Kernel, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

const HELPERS = [
  "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
  "inc(x) => x + 1",
  "dec(x) => x - 1",
  // A function that calls itself and at its end tests the byte at `y`: what a caller knows of that byte decides the test.
  "held_y(t, x, y, n) => if n == 0 then (if byte(t, y) == 45 then 1 else 2) else held_y(t, x, y, n - 1)",
  // `captures`: a function written in the body that holds the body's unknown `t` only in what it applies,
  // and one that holds it only as an entry of a structure it writes. Each is handed to a function that calls itself.
  "applies(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then applies(p.next, t, applying(t, at + 1)) else 0 - 1",
  "applying(t, from) =>\n  walk = (q, s, at) => if q.k == `end then (if from == 1 then inc else dec)(at) else if byte(s, at) == q.b then walk(q.next, s, at + 1) else at\n  walk(pat_spaces, t, from)",
  "in_entry(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then in_entry(p.next, t, entering(t, at + 1)) else 0 - 1",
  "entering(t, from) =>\n  walk = (q, s, at) => if q.k == `end then at + {a: from}.a else if byte(s, at) == q.b then walk(q.next, s, at + 1) else at\n  walk(pat_spaces, t, from)",
  // A function written there that holds no unknown of the instance, with a function inside it that reads its parameter.
  "nested_own(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then nested_own(p.next, t, nesting(t, at + 1)) else 0 - 1",
  "nesting(t, from) =>\n  walk = (q, s, at) => if q.k == `end then (z => z + at)(0) else if byte(s, at) == q.b then walk(q.next, s, at + 1) else at\n  walk(pat_spaces, t, from)",
  "pat_inner = {k: `b, b: 47, next: {k: `b, b: 47, next: {k: `end}}}",
  "pat_spaces = {k: `b, b: 32, next: {k: `b, b: 32, next: {k: `end}}}",
  // The same function written in a specialized instance's body, holding the instance's unknown `g`.
  "applies_inside(g, t, at) => if byte(t, at) == 32 then applies_inside(g, t, at + 1) else walk_with(x => g(x), t, at)",
  "walk_with(h, t, at) => if byte(t, at) == 120 then walk_with(h, t, at + 1) else h(at)",
  // `saidIn`, what is kept: one expression said at two calls that hand it over at different places.
  "two_calls(t, a) => if byte(t, a) == 45 then held_y(t, a + 1, a + 1, bits.length(t) / 8 - 2) + held_y(t, a + 1, a, bits.length(t) / 8 - 2) else 0",
  // `saidIn`, the function in a saying: the caller knows `byte(t, a) < 45`, and the body asks whether it is 45.
  "other_test(t, a) => if byte(t, a) < 45 then held_y(t, a, a, bits.length(t) / 8 - 2) else 0",
  // `saidIn`, equality either way round: the caller knows that `45 == byte(t, a)` did not hold, and the body asks `byte(t, y) == 45`.
  "turned_call(t, a) => if 45 == byte(t, a) then 0 else held_y(t, a, a, bits.length(t) / 8 - 2)",
  // `saidIn`, an unknown that is not handed over: `x` stands for `a + 1`, and the function called is handed `a`.
  "outer_knows(t, a, x, n) => if n == 0 then (if byte(t, x) == 45 then inner_asks(t, a, bits.length(t) / 8 - 2) else 0) else outer_knows(t, a, x, n - 1)",
  "inner_asks(t, a, n) => if n == 0 then (if byte(t, a + 1) == 45 then 1 else 2) else inner_asks(t, a, n - 1)",
];

/** A case: a function of one parameter, and texts on which the function made must answer as the original does. */
const CASES = {
  applies: ["t => applies(pat_inner, t, 0)", ['"/  /  "', '"/ /  "', '"//"', '"/ x"', '""']],
  in_entry: ["t => in_entry(pat_inner, t, 0)", ['"/  /  "', '"/ /  "', '"//"', '"/ x"', '""']],
  nested_own: ["t => nested_own(pat_inner, t, 0)", ['"/  /  "', '"/ /  "', '"//"', '"/ x"', '""']],
  applies_inside: ["t => applies_inside(if byte(t, 0) == 32 then inc else dec, t, 0)", ['"  y"', '"y"', '"xxy"', '" xy"', '""']],
  two_calls: ["t => two_calls(t, bits.length(t) / 8 - 2)", ['"ab--"', '"abc-d"', '"--"']],
  other_test: ["t => other_test(t, bits.length(t) / 8 - 2)", ['"ab-d"', '"ab d"', '"abzd"']],
  turned_call: ["t => turned_call(t, bits.length(t) / 8 - 2)", ['"ab-d"', '"abcd"', '"-d"']],
  outer_knows: ["t => outer_knows(t, bits.length(t) / 8 - 3, bits.length(t) / 8 - 3 + 1, bits.length(t) / 8 - 2)", ['"ab-d"', '"abcd"', '"a-cd-"']],
} as const;
type Name = keyof typeof CASES;

const lines = [
  "capability output",
  ...HELPERS,
  ...Object.entries(CASES).flatMap(([name, [fn, args]]) => [`export case_${name} = ${fn}`, ...args.map((a, i) => `export case_${name}_given_${i} = ${a}`)]),
  "",
];

interface Measured {
  /** False when `specialize` gave no function. */
  readonly ends: boolean;
  /** The forms in the description of the function made. */
  readonly parts: number;
  /** The steps the original takes over the case's texts, and the function made. */
  readonly original: number;
  readonly made: number;
  /** True when the function made answers as the original on each text. */
  readonly same: boolean;
}

const measure = (name: Name): Measured => {
  const e = emitted(lines.join("\n"), "next/ext/lib/walks_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k: Kernel = createMachine();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (n: string): Value => {
    const found = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === n);
    if (found === undefined) throw new Error(`no ${n}`);
    return found[1];
  };
  const f = member(`case_${name}`);
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 1_000_000 });
  if (k.kind(k.current(done.value)) !== "composed-function") return { ends: false, parts: 0, original: 0, made: 0, same: false };
  const parts = (v: Value): number => {
    const s = k.current(k.evaluate(v).value);
    if (k.kind(s) !== "structure") return 0;
    const entries = k.entriesOf(s);
    const named = (key: Value | null): string | undefined => (key !== null && k.kind(key) === "symbol" ? k.symbolName(key) : undefined);
    let n = entries.some(([key]) => named(key) === "form") ? 1 : 0;
    for (const [key, x] of entries) if (named(key) !== "at") n += parts(x);
    return n;
  };
  const described = k.evaluate(k.expression(k.kernelPrimitive("describe"), [k.inspectionRight(), done.value]), { steps: 1e8 });
  let [original, made, same] = [0, 0, true];
  CASES[name][1].forEach((_, i) => {
    const a = member(`case_${name}_given_${i}`);
    const [r0, r1] = [k.evaluate(k.expression(f, [a]), { steps: 1e7 }), k.evaluate(k.expression(done.value, [a]), { steps: 1e7 })];
    original += r0.steps;
    made += r1.steps;
    const [v0, v1] = [k.current(r0.value), k.current(r1.value)];
    same &&= r0.ended === "complete" && r1.ended === "complete" && k.kind(v0) === "bits" && k.kind(v1) === "bits" && Buffer.from(k.bitsOf(v0).bytes).equals(Buffer.from(k.bitsOf(v1).bytes));
  });
  return { ends: true, parts: parts(described.value), original, made, same };
};

const shown = (m: Measured): string => (m.ends ? `${m.parts} parts left, a run takes ${m.made} steps where the original takes ${m.original}, the same answers: ${m.same}` : "no function was made");

// ---- `captures` -------------------------------------------------------------
// A function written in a specialized instance's body, which holds the instance's unknown, gets no instance of
// its own outside that body: there the unknown means nothing. With the part not read, an instance is made
// outside, and the function made answers wrongly.

test("captures: an unknown held only in what an expression applies is found", (t) => {
  const m = measure("applies");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("captures: an unknown held only as an entry of a structure is found", (t) => {
  const m = measure("in_entry");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("captures: a parameter of the function around is not taken for something put into the function inside", (t) => {
  const m = measure("nested_own");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The function inside reads `at`, which is the outer function's own. So the outer one holds nothing of the
  // instance and gets instances of its own: 227 steps. Taken for something put in, it gets none: 272.
  assert.ok(m.made < 250, shown(m));
});

// The function `x => g(x)` holds the unknown `g` of the instance it is written in, and it is written directly as
// an argument. Such a function was not asked what it holds, and an instance of `walk_with` was made around it:
// on the text " xy" the function made answered with an expression where the original answers 3. Found while
// this file was written, on 2026-12-03, and there before trial B; mended in chunk K22 (B-218 of docs/backlog.md).
test("captures: a function that applies a specialized instance's unknown, handed to a function that calls itself", (t) => {
  const m = measure("applies_inside");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

// ---- `saidIn` ---------------------------------------------------------------
// What a caller's branch knows is said in the terms of the function called. Where the saying is right, the
// function is made knowing it and the test in its body is gone; where it is wrong or empty, the test stays and
// a run takes more steps, or a function is made for knowledge that is not about it.

test("saidIn: what is kept of a saying is kept for the places it was said under", (t) => {
  const m = measure("two_calls");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The second call hands `a` over where the first hands `a + 1`. Said for its own places, the fact applies there: 175 steps.
  // Kept from the first call's places, it does not: 195.
  assert.ok(m.made < 185, shown(m));
});

test("saidIn: a saying holds the function, so knowledge of one test is not taken for knowledge of another", (t) => {
  const m = measure("other_test");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The caller knows `byte(t, a) < 45`; the body asks whether that byte is 45. No function is made for it: 136 parts.
  // With the function left out of a saying the two say the same, and one is made: 181.
  assert.ok(m.parts < 160, shown(m));
});

test("saidIn: an equality is said the same either way round", (t) => {
  const m = measure("turned_call");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // Said in one order, what the caller knows of `45 == byte(t, a)` decides the body's `byte(t, y) == 45`: 64 steps. Otherwise 74.
  assert.ok(m.made < 70, shown(m));
});

test("saidIn: an unknown that is not handed over is said by what it stands for", (t) => {
  const m = measure("outer_knows");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // `x` stands for `a + 1` and the function called is handed `a`: the fact about the byte at `x` is said as
  // one about the byte at its `a + 1`, and decides the test there: 117 steps. With `x` not followed, 133.
  assert.ok(m.made < 125, shown(m));
});
