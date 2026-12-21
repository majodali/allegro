// Tests of the check of the ruled decisions (next/tools/decision-map.ts),
// run by Node's test runner (`npm run test:next`). The check is probed
// against known-bad files built in memory before it is trusted, and the
// committed file is checked.

import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "fs";
import * as path from "path";
import {
  parseDecisions, checkDecisions, checkRepository, renameDecision, readDecisions, casesByDecision, unitOf,
  CASES_PATH, DECISIONS_PATH,
} from "./decision-map.js";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");

const FIXTURE = `# The ruled decisions

Text before the parts, with a line shaped like a field:

- Decides: not a decision's line.

## Part I: The bet

> A statement of the part.

### First chapter

A summary.

#### Alpha

- Decides: something.
- Depends on: none
- Options recorded: another thing
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Beta

- Decides: something else.
- Depends on: Alpha
- Options recorded: none
- Type: implementation
- Significance: 2
- State: none
- Unit: none
- Use case: a case.
- Formerly: Beta, old title

## Part VI: Building

### The kernel's interface

#### Gamma

- Decides: a third thing.
- Depends on: none
- Options recorded: none
- Type: capability
- Significance: 3
- State: none
- Unit: none

### Plans as outcome graphs

**Held, not ruled.** Set aside.

#### Delta

- Decides: a fourth thing.
- Depends on: none
- Options recorded: none
- Type: capability
- Significance: 1
- State: none
- Unit: none

### Tools

#### Epsilon

- Decides: a fifth thing.
- Depends on: none
- Options recorded: none
- Type: capability
- Significance: 4
- State: none
- Unit: none
`;

const exists = (rel: string) => rel === "next/kernel/eval.ts";
const check = (text: string) => checkDecisions(text, exists);
/** The fixture with one line of the decision titled `title` replaced. */
const withLine = (title: string, field: string, to: string | null, text = FIXTURE): string => {
  const lines = text.split("\n");
  let i = lines.indexOf(`#### ${title}`);
  assert.ok(i >= 0, title);
  for (i++; !lines[i].startsWith(`- ${field}:`); i++) assert.ok(i < lines.length - 1 && !lines[i].startsWith("#"), field);
  if (to === null) lines.splice(i, 1); else lines[i] = to;
  return lines.join("\n");
};

test("the parser reads each decision with its part, its chapter and its fields, and nothing before the parts", () => {
  const { decisions, findings } = parseDecisions(FIXTURE);
  assert.deepEqual(findings, []);
  assert.deepEqual(decisions.map((d) => [d.title, d.part, d.chapter, d.fields["Type"], d.fields["Significance"], d.held]), [
    ["Alpha", "I", "First chapter", "capability", "5", false],
    ["Beta", "I", "First chapter", "implementation", "2", false],
    ["Gamma", "VI", "The kernel's interface", "capability", "3", false],
    ["Delta", "VI", "Plans as outcome graphs", "capability", "1", true],
    ["Epsilon", "VI", "Tools", "capability", "4", false],
  ]);
  assert.equal(decisions[0].fields["Decides"], "something.");
  assert.equal(decisions[1].fields["Use case"], "a case.");
  assert.deepEqual(decisions.map((d) => d.was), [[], ["Beta, old title"], [], [], []]);
  assert.equal(decisions[0].line, FIXTURE.split("\n").indexOf("#### Alpha") + 1);
});

test("a consistent file passes, and the summary counts the states", () => {
  const r = check(FIXTURE);
  assert.deepEqual(r.findings, []);
  assert.equal(r.summary, "decision-map: 5 decisions · state none 5, carried 0, adapted 0, written 0, proved 0, not needed 0 — consistent");
});

test("a title given twice fails", () => {
  const text = FIXTURE.replace("#### Gamma", "#### Alpha");
  assert.match(check(text).findings.join("\n"), /"Alpha": the title is also the decision's at line \d+/);
  assert.equal(check(text).findings.length, 1);
});

test("a missing field fails, each of the seven; an empty one fails", () => {
  for (const f of ["Decides", "Depends on", "Options recorded", "Type", "Significance", "State", "Unit"]) {
    const r = check(withLine("Gamma", f, null));
    assert.equal(r.findings.length, 1, f);
    assert.match(r.findings[0], new RegExp(`"Gamma": no ${f} line$`));
  }
  assert.match(check(withLine("Gamma", "Decides", "- Decides: ")).findings.join("\n"), /"Gamma": the Decides line is empty$/);
});

test("a field given twice fails; an unknown field fails; a line that is no field fails", () => {
  assert.match(check(withLine("Gamma", "State", "- State: none\n- State: none")).findings.join("\n"), /"Gamma": the field State is given twice$/);
  assert.match(check(withLine("Gamma", "State", "- State: none\n- Notes: a note")).findings.join("\n"), /"Gamma": unknown field Notes$/);
  assert.match(check(withLine("Gamma", "State", "- State: none\nA sentence.")).findings.join("\n"), /"Gamma": a line that is no field/);
});

test("a type outside the two fails; a significance outside 1 to 5 fails", () => {
  assert.match(check(withLine("Gamma", "Type", "- Type: capability — a note")).findings.join("\n"), /"Gamma": Type "capability — a note" is neither capability nor implementation$/);
  for (const s of ["0", "6", "3 — a reason", "high"]) {
    assert.match(check(withLine("Gamma", "Significance", `- Significance: ${s}`)).findings.join("\n"), /"Gamma": Significance ".*" is not a number from 1 to 5$/, s);
  }
});

test("a state with no unit fails; a state outside the six fails", () => {
  assert.match(check(withLine("Gamma", "State", "- State: written")).findings.join("\n"), /"Gamma": state written with no unit$/);
  const r = check(withLine("Delta", "State", "- State: done"));
  assert.equal(r.findings.length, 1);
  assert.match(r.findings[0], /"Delta": State "done" is not one of none, carried, adapted, written, proved, not needed$/);
});

test("a unit outside next/ fails; a unit that does not exist fails; one that exists passes, in code marks or not", () => {
  const set = (title: string, state: string, unit: string, text = FIXTURE) => withLine(title, "Unit", `- Unit: ${unit}`, withLine(title, "State", `- State: ${state}`, text));
  const bad = set("Epsilon", "carried", "next/../src/x.ts", set("Delta", "adapted", "`next/models/plan.alg`", set("Gamma", "written", "src/evaluator.ts")));
  const f = check(bad).findings;
  assert.equal(f.length, 3);
  assert.match(f[0], /"Gamma": unit src\/evaluator.ts is not a path under next\/$/);
  assert.match(f[1], /"Delta": unit next\/models\/plan.alg does not exist$/);
  assert.match(f[2], /"Epsilon": unit next\/\.\.\/src\/x.ts is not a path under next\/$/);
  for (const unit of ["next/kernel/eval.ts", "`next/kernel/eval.ts`"]) {
    const ok = check(set("Gamma", "proved", unit));
    assert.deepEqual(ok.findings, []);
    assert.match(ok.summary, /state none 4, carried 0, adapted 0, written 0, proved 1, not needed 0 — consistent$/);
  }
  assert.equal(unitOf("none"), null);
  assert.equal(unitOf("`next/kernel/eval.ts`"), "next/kernel/eval.ts");
});

test("not needed is a state with no unit: a decision with nothing to build in the new tree", () => {
  const ok = check(withLine("Gamma", "State", "- State: not needed"));
  assert.deepEqual(ok.findings, []);
  assert.match(ok.summary, /state none 4, carried 0, adapted 0, written 0, proved 0, not needed 1 — consistent$/);
  const unit = check(withLine("Gamma", "Unit", "- Unit: next/kernel/eval.ts", withLine("Gamma", "State", "- State: not needed")));
  assert.equal(unit.findings.length, 1);
  assert.match(unit.findings[0], /"Gamma": state not needed with a unit; a decision with nothing to build names none$/);
});

test("a heading that is no part fails; a decision under no chapter fails; a file with no decision fails", () => {
  assert.match(check(FIXTURE.replace("## Part VI: Building", "## Building")).findings.join("\n"), /"## Building" is no part heading/);
  const none = check(FIXTURE.replace("### First chapter\n", "")).findings;
  assert.equal(none.length, 2);
  assert.match(none[0], /"Alpha": the decision is under no chapter$/);
  assert.match(none[1], /"Beta": the decision is under no chapter$/);
  assert.deepEqual(check("# A title\n").findings, ["the file holds no decision"]);
});

test("a former title that is a decision now fails", () => {
  const f = check(withLine("Beta", "Formerly", "- Formerly: Gamma")).findings;
  assert.equal(f.length, 1);
  assert.match(f[0], /"Beta": Formerly names "Gamma", which is a decision now$/);
});

test("a rename retitles the decision and keeps the old title after its last field", () => {
  const r = renameDecision(FIXTURE, "Gamma", "Gamma, renamed");
  assert.equal(r.error, null);
  assert.deepEqual(check(r.text).findings, []);
  const d = parseDecisions(r.text).decisions[2];
  assert.deepEqual([d.title, d.was, d.fields["State"]], ["Gamma, renamed", ["Gamma"], "none"]);
  // A second rename adds a second line, oldest first; the other decisions are as they were.
  const again = renameDecision(r.text, "Gamma, renamed", "Gamma, renamed twice");
  assert.deepEqual(parseDecisions(again.text).decisions[2].was, ["Gamma", "Gamma, renamed"]);
  assert.deepEqual(parseDecisions(again.text).decisions.map((x) => x.title), ["Alpha", "Beta", "Gamma, renamed twice", "Delta", "Epsilon"]);
  assert.equal(again.text.split("\n").length, FIXTURE.split("\n").length + 2);
  // It refuses a title no decision has, and a new title that is taken.
  assert.match(renameDecision(FIXTURE, "No such decision", "Zeta").error!, /0 decisions titled/);
  assert.match(renameDecision(FIXTURE, "Gamma", "Alpha").error!, /a decision titled "Alpha" exists already/);
  assert.equal(renameDecision(FIXTURE, "Gamma", "Alpha").text, FIXTURE);
});

test("the cases of a decision are those that list it, in the corpus's order, and a former title counts for its row", () => {
  const rows = [{ title: "Alpha", was: [] }, { title: "Beta", was: ["Beta, old title"] }, { title: "Gamma", was: [] }];
  const cases = [
    { id: "c1", decisions: ["Alpha", "Beta"] },
    { id: "c2", decisions: ["Beta, old title"] },
    { id: "c3", decisions: ["No such decision"] },
    { id: "c4", decisions: ["Alpha", "Alpha"] },
    { id: "c5" },
  ];
  const r = casesByDecision(rows, cases);
  assert.deepEqual([...r.byTitle], [["Alpha", ["c1", "c4"]], ["Beta", ["c1", "c2"]], ["Gamma", []]]);
  assert.deepEqual([...r.unknown], [["No such decision", ["c3"]]]);
});

// ── The committed file ──

test("every decision a case of the committed corpus lists is a decision of the committed file, by its title or a former one", () => {
  const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, CASES_PATH), "utf-8")) as { cases: { id: string; decisions?: string[] }[] };
  const r = casesByDecision(readDecisions(ROOT), corpus.cases);
  assert.deepEqual([...r.unknown.keys()], []);
  assert.ok([...r.byTitle.values()].some((ids) => ids.length > 0));
});

test("the committed file is consistent", () => {
  const r = checkRepository(ROOT);
  assert.deepEqual(r.findings, []);
  const m = r.summary.match(/^decision-map: (\d+) decisions · .* — consistent$/);
  assert.ok(m, r.summary);
  assert.ok(Number(m[1]) >= 256, `${DECISIONS_PATH} held 256 decisions when it was written; it has ${m[1]}`);
  // Every part has decisions, and the two chapters set aside are held.
  const decisions = readDecisions(ROOT);
  assert.deepEqual([...new Set(decisions.map((d) => d.part))], ["I", "II", "III", "IV", "V", "VI"]);
  assert.deepEqual([...new Set(decisions.filter((d) => d.held).map((d) => d.chapter))], ["Plans as outcome graphs", "Finding solutions to a plan"]);
});
