// Tests of the document lints (scripts/doc-lint.ts, scripts/ir-lint.ts):
// each lint is probed against a known-bad document in a temporary root
// before its answer on the repository is trusted. The IR lint's test needs
// a checkout of methodology-tools ($MTOOL_HOME) and does nothing without
// one: `npm run lint:ir`, in CI's documents job, is what fails there.

import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { gateFindings, lintDocs } from "../../scripts/doc-lint.js";
import { irFiles, resolveMtool, runIrCheck } from "../../scripts/ir-lint.js";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const eq = (actual: unknown, expected: unknown, label?: string): void => assert.equal(actual, expected, label);

test("the document lints: each lint refuses a known-bad document in a probe root", () => {
  // The probe lives in its own root, so a concurrent shard running the gate
  // test never sees it (markdownFiles lists the repository, not this dir).
  const probe = fs.mkdtempSync(path.join(os.tmpdir(), "doc-lint-probe-"));
  try {
    fs.mkdirSync(path.join(probe, "docs/book"), { recursive: true });
    fs.writeFileSync(path.join(probe, "docs/book/first.md"), '# First\n\n<a id="def-thing"></a>**Thing**: defined here. See [later](second.md#def-later), a forward reference.\n');
    fs.writeFileSync(path.join(probe, "docs/book/second.md"), '# Second\n\n<a id="def-later"></a>**Later**. A [bad link](first.md#def-missing) and a bare B-999 citation, then B-999 again.\n');
    fs.writeFileSync(path.join(probe, "docs/reading-order.json"), JSON.stringify({ parts: [{ chapters: [{ doc: "docs/book/first.md", title: "First" }, { doc: "docs/book/second.md", title: "Second" }] }] }));
    const files = ["docs/book/first.md", "docs/book/second.md"];
    const r = lintDocs({ root: probe, files });
    eq(r.counts.anchors, 1, `one unresolved anchor: ${JSON.stringify(r.findings)}`);
    eq(r.findings.find((f) => f.check === "anchors")?.note, "no anchor #def-missing in docs/book/first.md");
    eq(r.counts.order, 1, "one forward reference, first.md → second.md");
    eq(r.counts.ids, 1, "B-999 bare once: the first use counts, the repeat does not");
    const problems = gateFindings(r, { ids: 0 });
    eq(problems.length, 3, `all three gate conditions fail on the probe: ${problems.join(" | ")}`);
    eq(gateFindings({ counts: { anchors: 0, order: 0, ids: 5 }, findings: [] }, { ids: 5 }).length, 0, "ids at the baseline passes");
    eq(gateFindings({ counts: { anchors: 0, order: 0, ids: 6 }, findings: [] }, { ids: 5 }).length, 1, "ids above the baseline fails");
    // An IR and a review record cite identifiers by convention (B-173): the
    // ids check skips them; the anchors check still reads them.
    fs.writeFileSync(path.join(probe, "docs/book/third.ir.md"), "# IR: third\n\nC1. B-998 is cited bare here, as provenance tags do. [decided: owner, 2026-10-30]\n");
    fs.writeFileSync(path.join(probe, "docs/book/third.review.md"), "# Review record\n\nRound 1: B-997 raised.\n");
    const ir = lintDocs({ root: probe, files: ["docs/book/third.ir.md", "docs/book/third.review.md"], checks: ["ids"] });
    eq(ir.counts.ids, 0, "no bare-identifier finding in an IR or a review record");
  } finally {
    fs.rmSync(probe, { recursive: true, force: true });
  }
});

test("the IR lint: every IR in the repository passes mtool ir check, and the tool refuses a known-bad IR", () => {
  const files = irFiles(ROOT);
  const home = resolveMtool(ROOT);
  if (home === null) return;
  if (files.length > 0) {
    const r = runIrCheck(home, ROOT, files);
    eq(r.exitCode, 0, `mtool ir check over ${files.length} file(s): ${r.output.trim().split("\n").slice(-6).join(" | ")}`);
  }
  // Probe the tool before trusting it: a bad reader, a bare pronoun, a dangling relation.
  const probe = fs.mkdtempSync(path.join(os.tmpdir(), "ir-lint-probe-"));
  try {
    const bad = path.join(probe, "bad.ir.md");
    fs.writeFileSync(bad, "# IR: bad\n\nReader: RD-9\nPurpose: thing\nStatus: draft\nSource: probe\n\n## Terms\n\n## Claims\n\nC1. This is it and that works. [decided: owner, 2026-10-30]\n\n## Relations\n\nR1. C1 supports C9 because so.\n\n## Evidence\n\n## Asks\n\nA0. No asks.\n");
    const r = runIrCheck(home, ROOT, [bad]);
    eq(r.exitCode !== 0, true, "the bad IR is refused");
    for (const ck of ["CK-07", "CK-01", "CK-06"]) eq(r.output.includes(ck), true, `${ck} fires on the probe: ${r.output.trim()}`);
  } finally {
    fs.rmSync(probe, { recursive: true, force: true });
  }
});
