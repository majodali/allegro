// The acceptance corpus (docs/plans/rebuild-acceptance.md §1 "Case" and
// "Class"): `next/corpus/cases.json` holds one case per pinned output line
// of the programs under next/corpus/programs/ and one per test the
// replaced implementation's suite registered, one case per line. A case
// carries its class (survives, changes, detail), the ruling and new result
// of a case that changes, the decisions it tests and the milestone that
// must pass it. The corpus is its own source: the implementation it was
// drawn from is no longer in the tree. This file checks it.
//
//   npx tsx next/tools/corpus.ts            the check (same as --check)
//   npx tsx next/tools/corpus.ts --check    findings, one per line; exit 1 on any
//   npm run lint:corpus                     the same check
//   npx tsx next/tools/corpus.ts --summary  the check's last line only
//   npx tsx next/tools/corpus.ts --apply <overlay.json>
//                                           class cases from an overlay: a map
//                                           from case id to class, ruling,
//                                           becomes, decisions, milestone and
//                                           an optional note; run the check after
//   npx tsx next/tools/corpus.ts --rename-decision "<old>" "<new>"
//                                           follow a decision that was
//                                           retitled: every case that lists
//                                           the old title, or cites it as its
//                                           ruling, takes the new one. Run it
//                                           after decision-map.ts --rename;
//                                           it refuses a new title that is
//                                           no decision
//   npx tsx next/tools/corpus.ts --follow-renames
//                                           the same for every former title
//                                           a decision records (its Formerly
//                                           lines) that a case still cites
//   npx tsx next/tools/corpus.ts --by-decision
//                                           one line per decision, in the
//                                           decisions' order: the number of
//                                           cases that list it, by class;
//                                           then the decisions no case lists
//   npx tsx next/tools/corpus.ts --by-decision "<title>"
//                                           the ids of the cases that list
//                                           that decision, each with its class
//                                           and milestone
//
// Where the cases come from.
//   A pin is a line of a program matching /\/\/\s*expect:\s*(.*)/, its
//   text the trimmed capture. The programs are those under
//   next/corpus/programs/ (tests/*.alg, demos/*/*.alg and basics.alg, at
//   the paths they had) that a test case names as run against its pins: a
//   case named `file: <basename>` or `grammar2/std: <basename> runs
//   end-to-end`. A pin's `file` is the program's path under
//   next/corpus/programs/.
//   A test case names the module and the name under which the replaced
//   suite registered a test. Two tests of one module with one name have
//   the ids `…<name>` and `…<name>#2`. The test's body is not in the tree:
//   the tag `present-tree` holds it, at the case's `module`. What the test
//   held is in the case: `programs`, `asserts`, and a note that restates
//   the condition.
//
// What the check catches. Every pin of a program run against its pins has
// exactly one case, at the same line with the same text, and no pin case
// lacks its pin; every test case's id follows from its module, its name
// and its place among the cases of that name; the cases are in the stable
// order; class, ruling, becomes, decisions and milestone obey the rules of
// docs/plans/rebuild-acceptance.md §1, against the titles of
// docs/ruled-decisions.md; a surviving test case states its condition; the
// recorded fields have their form. A case that cites a title a decision
// records as its former one passes, and the summary counts it, so a
// decision can be retitled without editing the corpus; --follow-renames
// then moves the cases.
//
// What it cannot catch. Whether a class, ruling, becomes, decision,
// milestone or restated condition is right, only that it is well formed.
// A test case removed from the file is not missed: nothing else lists the
// tests.
//
// Tested by next/tools/corpus.test.ts, against known-bad inventories.

import * as fs from "fs";
import * as path from "path";
import { DECISIONS_PATH, readDecisions } from "./decision-map.js";

export const CASES_PATH = "next/corpus/cases.json";
/** Where the programs the pins name are kept, at the paths the pins give. */
export const PROGRAMS_ROOT = "next/corpus/programs";
export { DECISIONS_PATH };

export const CLASSES = ["survives", "changes", "detail"] as const;
export type CaseClass = (typeof CLASSES)[number];

// ── Pins ──────────────────────────────────────────────────────────────

/** The suite's pin pattern, as `runAlgFile` and the grammar2 runner read it. */
export const PIN_PATTERN = /\/\/\s*expect:\s*(.*)/;

export interface Pin { file: string; ordinal: number; line: number; expect: string }

/** Every pin of one program, in order, ordinals from 1. */
export function pinsOf(file: string, text: string): Pin[] {
  const pins: Pin[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const m = raw.match(PIN_PATTERN);
    if (m) pins.push({ file, ordinal: pins.length + 1, line: i + 1, expect: m[1].trim() });
  });
  return pins;
}

/** The program files the corpus draws from, repo-relative, sorted. */
export function programFiles(root: string): string[] {
  const out: string[] = [];
  const algIn = (dir: string) =>
    fs.existsSync(path.join(root, dir))
      ? fs.readdirSync(path.join(root, dir)).filter((n) => n.endsWith(".alg") && fs.statSync(path.join(root, dir, n)).isFile()).map((n) => `${dir}/${n}`)
      : [];
  out.push(...algIn("tests"));
  if (fs.existsSync(path.join(root, "demos"))) {
    for (const d of fs.readdirSync(path.join(root, "demos"))) {
      if (fs.statSync(path.join(root, "demos", d)).isDirectory()) out.push(...algIn(`demos/${d}`));
    }
  }
  if (fs.existsSync(path.join(root, "basics.alg"))) out.push("basics.alg");
  return out.sort();
}

/** The test-name forms of the two runners that compare a program with its pins. */
export const PIN_RUNNERS: RegExp[] = [/^file: (.+\.alg)$/, /^grammar2\/std: (\S+\.alg) runs end-to-end$/];

/** The programs the registered tests run against their pins, by basename. */
export function pinnedPrograms(registered: RegisteredTest[], programs: string[]): { files: string[]; findings: string[] } {
  const byBase = new Map<string, string[]>();
  for (const p of programs) byBase.set(path.posix.basename(p), [...(byBase.get(path.posix.basename(p)) ?? []), p]);
  const files = new Set<string>();
  const findings: string[] = [];
  for (const t of registered) {
    for (const re of PIN_RUNNERS) {
      const m = t.name.match(re);
      if (!m) continue;
      const hits = byBase.get(m[1]) ?? [];
      if (hits.length === 1) files.add(hits[0]);
      else if (hits.length === 0) findings.push(`test "${t.name}" runs ${m[1]}, which is no program under ${PROGRAMS_ROOT}`);
      else findings.push(`test "${t.name}" runs ${m[1]}, which names ${hits.length} programs (${hits.join(", ")})`);
    }
  }
  return { files: [...files].sort(), findings };
}

// ── Registered tests ──────────────────────────────────────────────────

export interface RegisteredTest { module: string; name: string }

// ── Cases ─────────────────────────────────────────────────────────────

export interface PinCase {
  id: string; kind: "pin"; file: string; line: number; expect: string;
  class: CaseClass | null; decisions: string[]; milestone: number | null;
  [field: string]: unknown;
}
export interface TestCase {
  id: string; kind: "test"; module: string; name: string;
  class: CaseClass | null; decisions: string[]; milestone: number | null;
  [field: string]: unknown;
}
export type Case = PinCase | TestCase;
export interface Corpus { _: string; cases: Case[] }

export const NOTE =
  "The acceptance corpus (B-196, docs/plans/rebuild-acceptance.md §1 'Case' and 'Class', chunk Q2): one case per line. " +
  "A pin case is one '// expect:' line of a program under next/corpus/programs/ that a test case runs against its pins (id pin:<file>#<ordinal>, the line and the pinned text exactly; file is the path under next/corpus/programs/); " +
  "a test case is one test the replaced suite registered, whose body the tag present-tree holds at the case's module (id test:<module without src/test/ and .ts>:<name>, #2 for a second test of one name in one module). " +
  "Pins come first by file then ordinal, tests by module then registration. id, kind, file, line, expect, module and name are fixed: nothing rewrites them and the check holds them; " +
  "class (null, survives, changes, detail), ruling and becomes (required when class is changes: a decision title of docs/ruled-decisions.md and the new result), " +
  "decisions (titles of docs/ruled-decisions.md) and milestone (1 to 9, required when class is survives or changes) are edited by hand. " +
  "A test case of class survives says what must hold without its test's body: it runs a program against its pins, or holds programs, or its note restates the condition after the word restated. " +
  "programs and asserts, on a test case, were recorded once from a run of that suite (2026-12-23) and nothing rewrites them: " +
  "programs lists each text the test had that tree evaluate (text, or file when it is a program under next/corpus/programs/), the names of its extensions, typed when the standard language's literals were on, soft when failures did not stop it, " +
  "and either value (the line that tree prints for the result, null for none) or stops (the message), with the notifications of the compilation; " +
  "asserts lists what each assertion of the test expected (expected with its label, or throws with its pattern), in order. " +
  "Checked by npm run lint:corpus.";

/** The id part of a module: `src/test/base.ts` -> `base`, `src/boundary-tests.ts` -> `boundary-tests`. */
export function moduleId(module: string): string {
  return module.replace(/^src\/test\//, "").replace(/^src\//, "").replace(/\.ts$/, "");
}

/** Derived pin cases, in the stable order. */
export function pinCases(pins: Pin[]): PinCase[] {
  return [...pins]
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.ordinal - b.ordinal))
    .map((p) => ({ id: `pin:${p.file}#${p.ordinal}`, kind: "pin", file: p.file, line: p.line, expect: p.expect, class: null, decisions: [], milestone: null }));
}

/** Derived test cases, in the stable order: by module, then registration. */
export function testCases(registered: RegisteredTest[]): TestCase[] {
  const seen = new Map<string, number>();
  const withIds = registered.map((t, i) => {
    const base = `test:${moduleId(t.module)}:${t.name}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { i, c: { id: n === 1 ? base : `${base}#${n}`, kind: "test" as const, module: t.module, name: t.name, class: null, decisions: [], milestone: null } };
  });
  return withIds.sort((a, b) => (a.c.module < b.c.module ? -1 : a.c.module > b.c.module ? 1 : a.i - b.i)).map((x) => x.c);
}

/** The tests that share a name, with their modules. */
export function duplicateNames(registered: RegisteredTest[]): { name: string; modules: string[] }[] {
  const by = new Map<string, string[]>();
  for (const t of registered) by.set(t.name, [...(by.get(t.name) ?? []), t.module]);
  return [...by].filter(([, ms]) => ms.length > 1).map(([name, modules]) => ({ name, modules }));
}

const PIN_KEYS = ["id", "kind", "file", "line", "expect", "class", "ruling", "becomes", "decisions", "milestone"] as const;
const TEST_KEYS = ["id", "kind", "module", "name", "class", "ruling", "becomes", "decisions", "milestone"] as const;

/** One case as one line of JSON, its fields in the fixed order; ruling and becomes only when present. */
export function serializeCase(c: Case): string {
  const r = c as Record<string, unknown>;
  const keys: readonly string[] = r.kind === "pin" ? PIN_KEYS : TEST_KEYS;
  const ordered: Record<string, unknown> = {};
  for (const k of keys) {
    if ((k === "ruling" || k === "becomes") && !(k in r)) continue;
    ordered[k] = r[k];
  }
  for (const k of Object.keys(r)) if (!keys.includes(k)) ordered[k] = r[k];
  return JSON.stringify(ordered);
}

/** The whole file: one case per line, so edits to different cases merge without conflict. */
export function serializeCorpus(corpus: Corpus): string {
  const rows = corpus.cases.map((c, i) => `    ${serializeCase(c)}${i < corpus.cases.length - 1 ? "," : ""}`);
  return `{\n  "_": ${JSON.stringify(corpus._)},\n  "cases": [\n${rows.join("\n")}\n  ]\n}\n`;
}

// ── Classing from an overlay ──────────────────────────────────────────

/** The fields an overlay may set on a case: the hand-edited ones, and a note. */
export const OVERLAY_FIELDS = ["class", "ruling", "becomes", "decisions", "milestone", "note"] as const;
export type Overlay = Record<string, Record<string, unknown>>;
export interface ApplyResult { corpus: Corpus; applied: number; errors: string[] }

/**
 * Class cases from an overlay: a map from case id to the hand-edited
 * fields. An entry replaces those fields on its case whole, so a field the
 * entry leaves out (a `ruling` on a case that no longer changes) is
 * removed. An id that is no case, or a field outside OVERLAY_FIELDS, is an
 * error and nothing is applied. Whether the result is well formed is the
 * check's question, not this function's.
 */
export function applyOverlay(corpus: Corpus, overlay: Overlay): ApplyResult {
  const errors: string[] = [];
  const ids = new Set(corpus.cases.map((c) => c.id));
  for (const [id, entry] of Object.entries(overlay)) {
    if (!ids.has(id)) errors.push(`overlay: ${id} is not a case of the corpus`);
    for (const k of Object.keys(entry)) if (!(OVERLAY_FIELDS as readonly string[]).includes(k)) errors.push(`overlay: ${id} sets ${k}, which an overlay may not set`);
  }
  if (errors.length > 0) return { corpus, applied: 0, errors };
  let applied = 0;
  const cases = corpus.cases.map((c) => {
    const entry = overlay[c.id];
    if (!entry) return c;
    applied++;
    const out: Record<string, unknown> = { ...c };
    for (const k of OVERLAY_FIELDS) delete out[k];
    out.class = null; out.decisions = []; out.milestone = null;
    for (const [k, v] of Object.entries(entry)) out[k] = v;
    return out as Case;
  });
  return { corpus: { _: corpus._, cases }, applied, errors };
}

/** What the sources fix: the derived cases, in order. */
export interface Source { pins: PinCase[]; tests: TestCase[] }

export function deriveSource(pins: Pin[], registered: RegisteredTest[]): Source {
  return { pins: pinCases(pins), tests: testCases(registered) };
}

export function initialCorpus(src: Source): Corpus {
  return { _: NOTE, cases: [...src.pins, ...src.tests] };
}

// ── The check ─────────────────────────────────────────────────────────

export interface CheckResult { findings: string[]; summary: string }

/** Check the cases (parsed JSON, any shape) against the pins and tests of `src` and the decision titles. */
export function checkCorpus(src: Source, corpus: unknown, decisionTitles: Set<string>, former: Map<string, string> = new Map()): CheckResult {
  const known = (t: string): boolean => decisionTitles.has(t) || former.has(t);
  let onFormer = 0;
  const findings: string[] = [];
  const listed = corpus !== null && typeof corpus === "object" && Array.isArray((corpus as { cases?: unknown }).cases);
  const cases: unknown[] = listed ? (corpus as { cases: unknown[] }).cases : [];
  if (!listed) findings.push("the corpus has no cases list");

  const expected = new Map<string, Case>();
  const order = new Map<string, number>();
  [...src.pins, ...src.tests].forEach((c, i) => { expected.set(c.id, c); order.set(c.id, i); });
  const byId = new Map<string, number[]>();
  const counts = { pin: 0, test: 0, survives: 0, changes: 0, detail: 0, unclassed: 0 };
  let lastOrder = -1;
  let lastId = "";

  cases.forEach((raw, i) => {
    const at = `case ${i + 1}`;
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) { findings.push(`${at}: not an object`); return; }
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== "string") { findings.push(`${at}: no id`); return; }
    const label = `${at} ${r.id}`;
    byId.set(r.id, [...(byId.get(r.id) ?? []), i + 1]);
    if (r.kind === "pin") counts.pin++;
    else if (r.kind === "test") counts.test++;
    else findings.push(`${label}: kind ${JSON.stringify(r.kind)} is neither pin nor test`);

    const want = expected.get(r.id);
    if (want === undefined) {
      findings.push(r.kind === "pin"
        ? `${label}: no pin of a program under ${PROGRAMS_ROOT} has this id (its program, or the pin, is gone or not run against its pins)`
        : `${label}: its id does not follow from its module, its name and its place among the cases of that name`);
    } else {
      const fields = want.kind === "pin" ? (["kind", "file", "line", "expect"] as const) : (["kind", "module", "name"] as const);
      for (const f of fields) {
        const w = (want as Record<string, unknown>)[f];
        if (r[f] !== w) findings.push(`${label}: ${f} is ${JSON.stringify(r[f])}, its source says ${JSON.stringify(w)}`);
      }
      const k = order.get(r.id)!;
      if (k < lastOrder) findings.push(`${label}: out of the stable order, it comes before ${lastId}`);
      else { lastOrder = k; lastId = r.id; }
    }

    const cls = r.class;
    if (cls === null) counts.unclassed++;
    else if (typeof cls === "string" && (CLASSES as readonly string[]).includes(cls)) counts[cls as CaseClass]++;
    else findings.push(`${label}: class ${JSON.stringify(cls)} is not null, survives, changes or detail`);
    if (cls === "changes") {
      if (typeof r.ruling !== "string") findings.push(`${label}: class changes with no ruling`);
      else if (!known(r.ruling)) findings.push(`${label}: ruling "${r.ruling}" is no decision of ${DECISIONS_PATH}`);
      if (typeof r.becomes !== "string") findings.push(`${label}: class changes with no becomes (the new result, a string)`);
    }
    if (!Array.isArray(r.decisions) || r.decisions.some((d) => typeof d !== "string")) findings.push(`${label}: decisions is not a list of strings`);
    else for (const d of r.decisions as string[]) if (!known(d)) findings.push(`${label}: decision "${d}" is no decision of ${DECISIONS_PATH}`);
    const cited = [...(Array.isArray(r.decisions) ? (r.decisions as unknown[]) : []), r.ruling];
    if (cited.some((t) => typeof t === "string" && !decisionTitles.has(t) && former.has(t))) onFormer++;
    const ms = r.milestone;
    if (ms !== null && !(typeof ms === "number" && Number.isInteger(ms) && ms >= 1 && ms <= 9)) findings.push(`${label}: milestone ${JSON.stringify(ms)} is neither null nor 1 to 9`);
    if ((cls === "survives" || cls === "changes") && ms === null) findings.push(`${label}: class ${cls} with no milestone`);
    for (const f of recordedFindings(r)) findings.push(`${label}: ${f}`);
    if (r.kind === "test" && cls === "survives" && typeof r.name === "string" && !holdsCondition(r)) {
      findings.push(`${label}: class survives with no condition (a recorded program, or a note that restates what must hold)`);
    }
  });

  for (const c of [...src.pins, ...src.tests]) {
    const at = byId.get(c.id);
    if (at === undefined) findings.push(c.kind === "pin" ? `pin ${c.id} (line ${c.line}, "${c.expect}") has no case` : `test ${c.id} has no case`);
    else if (at.length > 1) findings.push(`${c.id} has ${at.length} cases (cases ${at.join(", ")})`);
  }

  const classed = counts.survives + counts.changes + counts.detail;
  const verdict = findings.length === 0 ? "consistent" : `${findings.length} finding(s)`;
  const summary =
    `corpus: ${cases.length} cases · pins ${counts.pin} · tests ${counts.test} · classed ${classed} ` +
    `(survives ${counts.survives}, changes ${counts.changes}, detail ${counts.detail}) · unclassed ${counts.unclassed}` +
    `${onFormer > 0 ? ` · ${onFormer} on a decision's former title (--follow-renames)` : ""} — ${verdict}`;
  return { findings, summary };
}

/**
 * Whether a surviving test case says what must hold without the test's
 * body: it runs a program against its pins (the pins are cases), or it
 * holds a recorded program, or its note restates the condition (the word
 * `restated` marks the restatement).
 */
export function holdsCondition(r: Record<string, unknown>): boolean {
  if (typeof r.name === "string" && PIN_RUNNERS.some((p) => p.test(r.name as string))) return true;
  if (Array.isArray(r.programs) && r.programs.length > 0) return true;
  return typeof r.note === "string" && /\brestated\b/i.test(r.note);
}

/**
 * What is wrong with a case's recorded fields. `programs` and `asserts`
 * were recorded once, on 2026-12-23, from a run of the suite the tag
 * `present-tree` holds: each text a test had that tree evaluate, with the value it
 * printed or the message it stopped with, and what each assertion of the
 * test expected. Nothing rewrites them; the check holds their form.
 */
export function recordedFindings(r: Record<string, unknown>): string[] {
  const out: string[] = [];
  const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
  if ("programs" in r) {
    if (r.kind !== "test") out.push("programs on a case that is no test");
    if (!Array.isArray(r.programs) || r.programs.length === 0) out.push("programs is not a list of one program or more");
    else r.programs.forEach((p: unknown, i: number) => {
      const at = `program ${i + 1}`;
      if (!isObject(p)) { out.push(`${at} is not an object`); return; }
      if ((typeof p.text === "string") === (typeof p.file === "string")) out.push(`${at} has not exactly one of text and file`);
      if (!Array.isArray(p.extensions) || p.extensions.some((e) => typeof e !== "string")) out.push(`${at}: extensions is not a list of names`);
      const value = "value" in p, stops = "stops" in p;
      if (value === stops) out.push(`${at} has not exactly one of value and stops`);
      if (value && p.value !== null && typeof p.value !== "string") out.push(`${at}: value is neither a printed line nor null`);
      if (stops && typeof p.stops !== "string") out.push(`${at}: stops is not a message`);
    });
  }
  if ("asserts" in r) {
    if (r.kind !== "test") out.push("asserts on a case that is no test");
    if (!Array.isArray(r.asserts) || r.asserts.length === 0) out.push("asserts is not a list of one assertion or more");
    else r.asserts.forEach((a: unknown, i: number) => {
      if (!isObject(a) || ("expected" in a) === ("throws" in a)) out.push(`assertion ${i + 1} has not exactly one of expected and throws`);
    });
  }
  return out;
}

// ── main ──────────────────────────────────────────────────────────────

/** Every pin of the programs under PROGRAMS_ROOT that a test case runs against its pins. */
export function presentPins(root: string, registered: RegisteredTest[]): { pins: Pin[]; findings: string[] } {
  const base = path.join(root, PROGRAMS_ROOT);
  const { files, findings } = pinnedPrograms(registered, programFiles(base));
  const pins = files.flatMap((f) => pinsOf(f, fs.readFileSync(path.join(base, f), "utf-8")));
  return { pins, findings };
}

export function decisionTitles(root: string): Set<string> {
  return new Set(readDecisions(root).map((d) => d.title));
}

/**
 * Follow a retitled decision: every case that lists `from` among its
 * decisions, or cites it as its ruling, takes `to`. Returns the ids of the
 * cases changed. A case that already lists `to` beside `from` keeps one.
 */
export function renameDecision(corpus: Corpus, from: string, to: string): { corpus: Corpus; changed: string[] } {
  const changed: string[] = [];
  const cases = corpus.cases.map((c) => {
    const lists = c.decisions.includes(from);
    const cites = c.ruling === from;
    if (!lists && !cites) return c;
    changed.push(c.id);
    const out = { ...c } as Case;
    if (lists) out.decisions = [...new Set(c.decisions.map((t) => (t === from ? to : t)))];
    if (cites) out.ruling = to;
    return out;
  });
  return { corpus: { ...corpus, cases }, changed };
}

export interface DecisionCases { title: string; survives: string[]; changes: string[]; detail: string[] }

/**
 * The cases by decision: for each decision, in the order given, the ids of
 * the cases that list it, by class. A case that lists a title not among the
 * decisions is skipped here; the check reports it.
 */
export function casesByDecision(decisions: { title: string }[], corpus: Corpus): DecisionCases[] {
  const rows = new Map<string, DecisionCases>();
  for (const d of decisions) rows.set(d.title, { title: d.title, survives: [], changes: [], detail: [] });
  for (const c of corpus.cases) {
    if (c.class === null) continue;
    for (const t of new Set(c.decisions)) rows.get(t)?.[c.class].push(c.id);
  }
  return [...rows.values()];
}

/** The former titles the decisions record (each one's Formerly lines), each with the decision's title now. */
export function formerTitles(root: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const d of readDecisions(root)) for (const t of d.was) out.set(t, d.title);
  return out;
}

function readJson(root: string, rel: string): { value: unknown; error: string | null } {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return { value: null, error: `${rel} does not exist` };
  try { return { value: JSON.parse(fs.readFileSync(file, "utf-8")), error: null }; }
  catch (e) { return { value: null, error: `${rel} is not JSON: ${(e as Error).message}` }; }
}

/**
 * The repository's check: the cases against the pins of the programs under
 * PROGRAMS_ROOT, against themselves (a test case's id follows from its
 * module, name and place) and against the decision titles.
 */
export function checkRepository(root: string): CheckResult {
  const cases = readJson(root, CASES_PATH);
  if (cases.error !== null) {
    const r = checkCorpus(deriveSource([], []), { cases: [] }, new Set());
    return { findings: [cases.error, ...r.findings], summary: r.summary.replace(/— .*$/, `— ${1 + r.findings.length} finding(s)`) };
  }
  const listed = (cases.value as { cases?: unknown }).cases;
  const tests: RegisteredTest[] = (Array.isArray(listed) ? listed : [])
    .filter((c): c is TestCase => c !== null && typeof c === "object" && (c as TestCase).kind === "test" && typeof (c as TestCase).module === "string" && typeof (c as TestCase).name === "string")
    .map((c) => ({ module: c.module, name: c.name }));
  const { pins, findings } = presentPins(root, tests);
  const r = checkCorpus(deriveSource(pins, tests), cases.value, decisionTitles(root), formerTitles(root));
  const all = [...findings, ...r.findings];
  return { findings: all, summary: r.summary.replace(/— (consistent|\d+ finding\(s\))$/, `— ${all.length === 0 ? "consistent" : `${all.length} finding(s)`}`) };
}

function main(): void {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
  const argv = process.argv.slice(2);
  const casesFile = path.join(root, CASES_PATH);

  if (argv[0] === "--apply") {
    if (!argv[1]) { console.error("--apply takes the path of an overlay file"); process.exit(1); }
    const corpus = JSON.parse(fs.readFileSync(casesFile, "utf-8")) as Corpus;
    const overlay = JSON.parse(fs.readFileSync(path.resolve(argv[1]), "utf-8")) as Overlay;
    const r = applyOverlay(corpus, overlay);
    if (r.errors.length > 0) { for (const e of r.errors) console.error(e); process.exit(1); }
    fs.writeFileSync(casesFile, serializeCorpus(r.corpus));
    console.log(`${CASES_PATH}: ${r.applied} case(s) classed from ${argv[1]}`);
    return;
  }

  if (argv[0] === "--rename-decision") {
    const [from, to] = [argv[1], argv[2]];
    if (!from || !to) { console.error('--rename-decision takes two titles: "<old>" "<new>"'); process.exit(1); }
    if (!decisionTitles(root).has(to)) { console.error(`"${to}" is no decision of ${DECISIONS_PATH}; run decision-map.ts --rename first`); process.exit(1); }
    const r = renameDecision(JSON.parse(fs.readFileSync(casesFile, "utf-8")) as Corpus, from, to);
    if (r.changed.length === 0) { console.error(`no case lists or cites "${from}"`); process.exit(1); }
    fs.writeFileSync(casesFile, serializeCorpus(r.corpus));
    console.log(`${CASES_PATH}: ${r.changed.length} case(s) moved from "${from}" to "${to}"`);
    return;
  }

  if (argv[0] === "--follow-renames") {
    let corpus = JSON.parse(fs.readFileSync(casesFile, "utf-8")) as Corpus;
    let moved = 0;
    for (const [from, to] of formerTitles(root)) {
      const r = renameDecision(corpus, from, to);
      if (r.changed.length === 0) continue;
      corpus = r.corpus; moved += r.changed.length;
      console.log(`${r.changed.length} case(s) moved from "${from}" to "${to}"`);
    }
    if (moved > 0) fs.writeFileSync(casesFile, serializeCorpus(corpus));
    console.log(`${CASES_PATH}: ${moved} case(s) moved`);
    return;
  }

  if (argv[0] === "--by-decision") {
    const corpus = JSON.parse(fs.readFileSync(casesFile, "utf-8")) as Corpus;
    const rows = casesByDecision(readDecisions(root), corpus);
    if (argv[1]) {
      const row = rows.find((r) => r.title === argv[1]);
      if (!row) { console.error(`no decision titled "${argv[1]}" in ${DECISIONS_PATH}`); process.exit(1); }
      const byId = new Map(corpus.cases.map((c) => [c.id, c]));
      for (const cls of CLASSES) for (const id of row[cls]) console.log(`${cls}\t${byId.get(id)!.milestone ?? "-"}\t${id}`);
      console.log(`${row.title}: survives ${row.survives.length}, changes ${row.changes.length}, detail ${row.detail.length}`);
      return;
    }
    for (const r of rows) console.log(`${r.survives.length}\t${r.changes.length}\t${r.detail.length}\t${r.title}`);
    const none = rows.filter((r) => r.survives.length + r.changes.length + r.detail.length === 0);
    console.log(`decisions ${rows.length} · listed by a case ${rows.length - none.length} · listed by none ${none.length} — columns: survives, changes, detail, title`);
    return;
  }

  const { findings, summary } = checkRepository(root);
  if (!argv.includes("--summary")) for (const f of findings) console.log(f);
  console.log(summary);
  if (findings.length > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
