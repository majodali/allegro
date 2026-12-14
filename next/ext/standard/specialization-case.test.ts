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
    for (const x of c.trace ?? []) assert.ok(x.holds(r.lines), `not so of the trace: ${x.says}`);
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

test("what a branch or a claim learnt is told as lapsed, each once, the two nested as brackets are", () => {
  // Since 2026-12-10 (docs/records/book-pass/told-to-an-observer.md, section 10): a host is told where facts go
  // out of force, so that it can say which are in force at any thing told. A "lapsed" answers the newest
  // "learnt" not yet answered, with the same outcome of the condition and the same count of facts.
  for (const c of CASES) {
    const r = ranCase(c);
    const open: { held: boolean; facts: number }[] = [];
    let learnt = 0;
    for (const l of r.lines) {
      if (l.did.what === "learnt") {
        open.push({ held: l.did.held, facts: l.did.facts });
        learnt++;
      }
      if (l.did.what === "lapsed") assert.deepEqual({ held: l.did.held, facts: l.did.facts }, open.pop(), `${c.name}: a lapse that answers no learning`);
    }
    assert.equal(open.length, 0, `${c.name}: ${open.length} of ${learnt} learnt and never lapsed`);
    assert.ok(learnt > 0, `${c.name}: nothing was learnt`);
  }
});

test("the end of an instance's body tells the body as it was left, and the end of a specialization the function made", () => {
  // Since 2026-12-11 (docs/records/book-pass/told-to-an-observer.md, section 11): needs 8 and 9 of the tool
  // stream. A host can then show the function as written beside what the specializer left of it.
  for (const c of CASES) {
    const r = ranCase(c);
    let bodies = 0;
    for (const l of r.lines) {
      if (l.did.what !== "done" && l.did.what !== "again") continue;
      assert.notEqual(l.did.left, undefined, `${c.name}: an instance's "${l.did.what}" tells no body`);
      bodies++;
    }
    assert.equal(bodies >= (r.made.specializing?.instances ?? 0), true, c.name);
    const end = r.lines[r.lines.length - 1].did;
    assert.ok(end.what === "ended" && end.outcome === "made" && end.made !== undefined, `${c.name}: the end tells no function made`);
    // The steps the end tells are those the specialization took: writing the function out adds none to them.
    assert.equal(end.spent, r.made.specializing?.steps);
  }
});
