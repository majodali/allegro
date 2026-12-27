// The specializer's remaining walks keep stacks of their own: the second
// half of the oracle of trial B.
//
// Whose: the kernel stream (lane R). Chunk B0 of
// docs/plans/harness-decided-trials.md section 10; outside the trial's
// boundary. A worker of the trial does not change this file. The first
// half, and what a to-do mark means here, is next/kernel/deep-walks.test.ts.
//
// Each program reaches one walk of the machine (next/kernel/machine-rules.ts,
// next/kernel/machine-specializer.ts) with a value or
// an expression nested many levels. Two of the walks fail on the host's
// stack, and `specialize` answers with the failure `limit`. Two stop at a
// count of 400 levels written into them and give nothing past it: the
// function made is still right, and does work a function made knowing
// more would not do. For those the test holds the steps the function made
// takes to the steps it takes where the nesting is shallow.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createMachine } from "../kernel/machine.js";
import type { Kernel, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

const DEEP = 100_000;
/** The depth for the walk that says an expression in a function's terms: its work today grows with the square of the depth. */
const DEEP_SAID = 20_000;
const SHALLOW = 100;

/** The functions the cases are written with, and the case for a nesting of `n` levels. */
const lines = (n: number): string[] => [
  "capability output",
  "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
  // A structure nested n deep, made in the body; `bottom` reads every level, so each is evaluated.
  "nested(n, v) => if n == 0 then v else nested(n - 1, {next: v})",
  "bottom(c, n) => if n == 0 then c.b - 1 else bottom(c.next, n - 1)",
  "loop(c, t, at) => if byte(t, at) == 31 + count(c) then loop(c, t, at + 1) else at",
  "id(x) => x",
  // An expression nested n deep over something not known.
  "far(x, n) => if n == 0 then x else far(x + 1, n - 1)",
  // A value made anew in the body, nested n deep, handed on unchanged by a function that calls itself.
  `export contained = t => (c => loop(c, t, bottom(c, ${n})))(nested(${n}, {b: 1}))`,
  // The same value handed to a function of the program as an argument a primitive is to read.
  `export known = t => (c => (d => if d == 0 then id(count(c)) else 7)(bottom(c, ${n})))(nested(${n}, {b: 1}))`,
  // Two expressions of the same content, each nested n deep: knowing that they are the same decides the inner condition.
  `export keyed = t => ((a, b) => if a + b == ${2 * n + 32} then (if b + a == ${2 * n + 32} then 1 else 2) else 3)(far(bits.length(t), ${n}), far(bits.length(t), ${n}))`,
  // What a branch learnt of an expression nested n deep, said in the terms of the function called under it.
  `g(x, n) => (e => if e == ${n + 16} then (if n == 0 then 1 else g(x, n - 1)) else 2)(far(x, ${n}))`,
  `w(x, n, first) => (e => if e == ${n + 16} + first then g(x, n) else w(x, n, 0))(far(x, ${n}))`,
  "export said = t => w(bits.length(t), bits.length(t) / 8, 1)",
  "",
];

type Case = "contained" | "known" | "keyed" | "said";

const kernelWith = (n: number): { k: Kernel; member: (name: Case) => Value } => {
  const e = emitted(lines(n).join("\n"), "next/ext/lib/deep_walks_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createMachine();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((x) => [x.hash, k.primitiveFunction(byHash.get(x.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (name: Case): Value => {
    const found = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name);
    if (found === undefined) throw new Error(`no ${name}`);
    return found[1];
  };
  return { k, member };
};

/** What `specialize` makes of a case, and the steps the function made takes on a text of two bytes, beside the original's answer. */
const specialized = (name: Case, n: number): { made: boolean; steps: number; same: boolean } => {
  const { k, member } = kernelWith(n);
  const f = member(name);
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 2_000_000_000);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 4e9 });
  if (k.kind(k.current(done.value)) !== "composed-function") return { made: false, steps: 0, same: false };
  const given = k.bits(new Uint8Array([45, 45]));
  const [r0, r1] = [k.evaluate(k.expression(f, [given]), { steps: 1e9 }), k.evaluate(k.expression(done.value, [given]), { steps: 1e9 })];
  const [v0, v1] = [k.current(r0.value), k.current(r1.value)];
  const same = k.kind(v0) === "bits" && k.kind(v1) === "bits" && Buffer.from(k.bitsOf(v0).bytes).equals(Buffer.from(k.bitsOf(v1).bytes));
  return { made: true, steps: r1.steps, same };
};

test(`a value made anew, nested ${DEEP} levels and handed on unchanged, is looked through for what it holds`, () => {
  const r = specialized("contained", DEEP);
  assert.equal(r.made, true, "the answer is a function, not the failure `limit`");
  assert.equal(r.same, true);
});

test(`a structure nested ${DEEP} levels is handed to a primitive in a run`, () => {
  const { k, member } = kernelWith(DEEP);
  const r = k.evaluate(k.expression(member("known"), [k.bits(new Uint8Array([45, 45]))]), { steps: 1e9 });
  assert.equal(r.ended, "complete");
  assert.deepEqual([...k.bitsOf(k.current(r.value)).bytes].at(-1), 1);
});

test(`a function that hands a structure nested ${DEEP} levels to a primitive is specialized`, () => {
  const r = specialized("known", DEEP);
  assert.equal(r.made, true, "the answer is a function, not the failure `limit`");
  assert.equal(r.same, true);
});

// The steps the function made takes grow with the nesting: the expression is evaluated at a run. What is beyond
// that growth is what the specializer left undecided, and is the same at any depth where nothing is given up.
test(`two expressions nested ${DEEP} levels are known to be the same, as two nested ${SHALLOW} are`, () => {
  const [shallow, deep] = [specialized("keyed", SHALLOW), specialized("keyed", DEEP)];
  assert.equal(shallow.made && deep.made && shallow.same && deep.same, true);
  // Until 2026-12-05 the function made took two steps for each level: it evaluated both expressions. Equal
  // expressions are joined since, and it evaluates the one.
  assert.equal(deep.steps - DEEP, shallow.steps - SHALLOW, "the steps beyond one for each level");
});

test(`what a branch learnt of an expression nested ${DEEP_SAID} levels is said to the function called, as of one nested ${SHALLOW}`, () => {
  const [shallow, deep] = [specialized("said", SHALLOW), specialized("said", DEEP_SAID)];
  assert.equal(shallow.made && deep.made && shallow.same && deep.same, true);
  // Until 2026-12-14 the function made took eight steps for each level. A call of a function to itself met
  // under no condition more than its opening was under is opened since, and it takes two.
  assert.equal(deep.steps - 2 * DEEP_SAID, shallow.steps - 2 * SHALLOW, "the steps beyond two for each level");
  assert.equal(shallow.steps, 2 * SHALLOW + 26, "the steps where the nesting is shallow");
});
