// Tests of the specializer said in the one form (`specialization-case.ts`; the cases are in
// `specialization-cases.ts`), and tests of the trace they read.
//
// Whose: the kernel stream (lane R). docs/records/book-pass/conforming-type.md, sections 14 and 16.

import assert from "node:assert/strict";
import { test } from "node:test";

import { runFile } from "../run.js";
import { HANDED, LANGUAGE } from "./configuration.js";
import { CASE_FILE, ranCase } from "./specialization-case.js";
import { CASES } from "./specialization-cases.js";

for (const c of CASES) {
  test(`${c.name}: specialized, the program answers as written, and the trace says what was decided`, (t) => {
    const r = ranCase(c);
    assert.deepEqual([r.made.lines, r.made.findings, r.made.refuted], [r.written.lines, r.written.findings, r.written.refuted]);
    assert.equal(r.made.lines.length, c.calls.length);
    assert.equal(r.made.specializing?.calls, 1);
    t.diagnostic(`${c.name}: ${r.trace.length} lines of trace; ${JSON.stringify(r.made.specializing)}`);
    for (const p of c.trace?.has ?? []) assert.ok(r.trace.some((l) => p.test(l)), `no line of the trace is ${p}`);
    for (const p of c.trace?.hasNot ?? []) assert.ok(!r.trace.some((l) => p.test(l)), `a line of the trace is ${p}`);
  });
}

test("a trace is whole: each specialization begun is ended, each instance begun is done, and the steps never go down", () => {
  const r = ranCase(CASES[0]);
  let [open, last] = [0, 0];
  for (const l of r.lines) {
    if (l.did.what === "ended" || l.did.what === "done") open--;
    assert.equal(l.depth, open);
    if (l.did.what === "begun" || l.did.what === "instance") open++;
    assert.ok(l.steps >= last);
    last = l.steps;
  }
  assert.equal(open, 0);
  const [first, end] = [r.lines[0].did, r.lines[r.lines.length - 1].did];
  assert.ok(first.what === "begun" && end.what === "ended" && end.outcome === "made");
  // What the specialization is said to have spent is what the result counts.
  assert.equal(end.what === "ended" ? end.spent : undefined, r.made.specializing?.steps);
});

test("listening changes nothing: the program prints the same, in the same steps, with the same counts", () => {
  const c = CASES[0];
  const r = ranCase(c);
  const quiet = runFile(CASE_FILE, (f) => (f === CASE_FILE ? r.text : undefined), {}, undefined, LANGUAGE, `${HANDED}spec(f) => specialize(f, 100000)\nimport value\n`);
  assert.deepEqual([quiet.lines, quiet.steps, quiet.specializing], [r.made.lines, r.made.steps, r.made.specializing]);
});
