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
import { CASES } from "./experiments.cases.js";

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

// The gate's fact reaches the terminal, two instances down: what an instance called asked is asked by the body
// that calls it. Measured 96 steps on 2026-12-15, and 160 before; the one written by hand takes 71.
test("gate_then_test: a test the gate made is not made again by the form it reads", (t) => {
  const m = measure("gate_then_test");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.alike && m.made <= 110, shown(m));
});

// A choice met again in the side its condition chose is that side. Measured 23 steps on 2026-12-15, and 25
// before; the one written by hand takes 24. It is deeper than that one by the two parts of the condition.
test("chosen_twice: a choice met in its own side is that side", (t) => {
  const m = measure("chosen_twice");
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.alike && m.made <= m.hand, shown(m));
});

test("the table of the experiments", (t) => {
  for (const name of Object.keys(CASES)) {
    const m = measure(name);
    t.diagnostic(`${name.padEnd(14)} program ${String(m.program).padStart(8)}  made ${String(m.made).padStart(8)}  hand ${String(m.hand).padStart(7)}  score ${written(scores(m).steps)}  depth ${m.depths.map((d) => String(d).padStart(5)).join(" ")}  score ${written(scores(m).depth)}  ${CASES[name].what}`);
  }
});
