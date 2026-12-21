// The check of the ruled decisions. `docs/ruled-decisions.md` holds every
// ruled decision, in the order of the book: a `## Part <n>: …` heading,
// under it a `### ` heading for each chapter, under that a `#### ` heading
// for each decision, and under the decision its fields, one to a line:
//
//   - Decides: …            what the decision decides
//   - Depends on: …         the decisions it rests on
//   - Options recorded: …   the alternatives not taken
//   - Type: …               capability or implementation
//   - Significance: …       1 to 5
//   - State: …              where the tree under next/ stands on it
//   - Unit: …               the file under next/ that realises it, or none
//   - Use case: …           optional
//   - Worked example: …     optional
//   - Formerly: …           a title it had before a rename; one line each
//
// A chapter whose text opens with "**Held, not ruled.**" holds decisions
// that are held. The acceptance corpus cases that test a decision are not
// stored in the file: each case of next/corpus/cases.json lists its
// decisions, and `--cases` derives the list from there.
//
//   npx tsx next/tools/decision-map.ts            the check (same as --check)
//   npx tsx next/tools/decision-map.ts --check    findings, one per line;
//                                                 exit 1 on any
//   npm run lint:decisions                        the same check
//   npx tsx next/tools/decision-map.ts --summary  the check's last line only
//   npx tsx next/tools/decision-map.ts --cases    for each decision, the number
//                                                 of corpus cases that test it
//   npx tsx next/tools/decision-map.ts --cases "<title>"
//                                                 the ids of that decision's cases
//   npx tsx next/tools/decision-map.ts --rename "<old>" "<new>"
//                                                 retitle a decision and keep
//                                                 the old title in a Formerly line
//
// A decision's state moves in the pull request that earns the move. The
// corpus check (next/tools/corpus.ts) accepts a case that still cites a
// former title, so a retitle passes the gate before the corpus follows it.
//
// Tested by next/tools/decision-map.test.ts, including against known-bad
// files (the repository's rule: probe a check before trusting it).

import * as fs from "fs";
import * as path from "path";

export const DECISIONS_PATH = "docs/ruled-decisions.md";
/** The acceptance corpus, whose cases each list the decisions they test. */
export const CASES_PATH = "next/corpus/cases.json";

export const PARTS = ["I", "II", "III", "IV", "V", "VI"] as const;
export type Part = (typeof PARTS)[number];
export const TYPES = ["capability", "implementation"] as const;
export type DecisionType = (typeof TYPES)[number];
export const STATES = ["none", "carried", "adapted", "written", "proved", "not needed"] as const;
export type State = (typeof STATES)[number];
/**
 * The state of a decision with nothing to build in the new tree: it says
 * how the present tree's host code is organised. A decision at this state
 * names no unit.
 */
export const NOT_NEEDED: State = "not needed";

/** The fields every decision has, in the order they are written. */
export const REQUIRED_FIELDS = ["Decides", "Depends on", "Options recorded", "Type", "Significance", "State", "Unit"] as const;
/** The fields a decision may have, after the required ones. */
export const OPTIONAL_FIELDS = ["Use case", "Worked example", "Formerly"] as const;
/** The line that opens the text of a chapter whose decisions are held. */
export const HELD_MARK = "**Held, not ruled.**";

/** One decision as the file writes it; a field the file does not give is null. */
export interface Decision {
  title: string;
  part: Part | null;
  chapter: string;
  /** Each field's text, by its name; `Formerly` is in `was`. */
  fields: Record<string, string>;
  /** The titles the decision had before a rename, oldest first. */
  was: string[];
  held: boolean;
  line: number; // 1-based line of the `#### ` heading
}

export interface Parsed { decisions: Decision[]; findings: string[] }

const FIELD = /^- ([A-Z][A-Za-z ]*): (.*)$/;

/** Read the parts, the chapters and the decisions of the file's text. */
export function parseDecisions(text: string): Parsed {
  const lines = text.split("\n");
  const decisions: Decision[] = [];
  const findings: string[] = [];
  let part: Part | null = null;
  let chapter: string | null = null;
  let held = false;
  let d: Decision | null = null;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const at = `line ${i + 1}`;
    if (raw.startsWith("## ")) {
      const p = raw.match(/^## Part ([IVX]+): /);
      part = p && (PARTS as readonly string[]).includes(p[1]) ? (p[1] as Part) : null;
      if (part === null) findings.push(`${at}: "${raw}" is no part heading (## Part <I to VI>: <title>)`);
      chapter = null; d = null; held = false;
      continue;
    }
    if (raw.startsWith("### ")) { chapter = raw.slice(4).trim(); d = null; held = false; continue; }
    if (raw.startsWith("#### ")) {
      d = { title: raw.slice(5).trim(), part, chapter: chapter ?? "", fields: {}, was: [], held, line: i + 1 };
      if (chapter === null) findings.push(`${at} "${d.title}": the decision is under no chapter`);
      decisions.push(d);
      continue;
    }
    if (d === null) { if (chapter !== null && raw.startsWith(HELD_MARK)) held = true; continue; }
    if (raw.trim() === "") continue;
    const f = raw.match(FIELD);
    const label = `${at} "${d.title}"`;
    if (!f) { findings.push(`${label}: a line that is no field (- <Field>: <text>)`); continue; }
    const [name, value] = [f[1], f[2].trim()];
    if (name === "Formerly") { d.was.push(value); continue; }
    if (!(REQUIRED_FIELDS as readonly string[]).includes(name) && !(OPTIONAL_FIELDS as readonly string[]).includes(name)) { findings.push(`${label}: unknown field ${name}`); continue; }
    if (name in d.fields) { findings.push(`${label}: the field ${name} is given twice`); continue; }
    d.fields[name] = value;
  }
  return { decisions, findings };
}

/** A unit as the file writes it: a path, in code marks or not; `none` is no unit. */
export function unitOf(text: string): string | null {
  const t = text.replace(/^`(.*)`$/, "$1");
  return t === "none" ? null : t;
}

// ── The check ─────────────────────────────────────────────────────────

export interface CheckResult { findings: string[]; summary: string }

/** Check the file's text. `fileExists` answers for a path from the repository's root. */
export function checkDecisions(text: string, fileExists: (rel: string) => boolean): CheckResult {
  const { decisions, findings: parseFindings } = parseDecisions(text);
  const findings = [...parseFindings];
  const states: Record<string, number> = Object.fromEntries(STATES.map((s) => [s, 0]));
  const lineOf = new Map<string, number>();
  for (const d of decisions) {
    const label = `line ${d.line} "${d.title}"`;
    const first = lineOf.get(d.title);
    if (first !== undefined) findings.push(`${label}: the title is also the decision's at line ${first}`);
    else lineOf.set(d.title, d.line);
    for (const f of REQUIRED_FIELDS) {
      if (!(f in d.fields)) findings.push(`${label}: no ${f} line`);
      else if (d.fields[f] === "") findings.push(`${label}: the ${f} line is empty`);
    }
    const type = d.fields["Type"];
    if (type !== undefined && type !== "" && !(TYPES as readonly string[]).includes(type)) findings.push(`${label}: Type "${type}" is neither capability nor implementation`);
    const sig = d.fields["Significance"];
    if (sig !== undefined && sig !== "" && !/^[1-5]$/.test(sig)) findings.push(`${label}: Significance "${sig}" is not a number from 1 to 5`);
    const state = d.fields["State"];
    const known = state !== undefined && (STATES as readonly string[]).includes(state);
    if (state !== undefined && state !== "" && !known) findings.push(`${label}: State "${state}" is not one of ${STATES.join(", ")}`);
    if (known) states[state]++;
    const unitText = d.fields["Unit"];
    if (unitText !== undefined && unitText !== "") {
      const unit = unitOf(unitText);
      if (unit !== null) {
        if (!unit.startsWith("next/") || path.posix.normalize(unit) !== unit) findings.push(`${label}: unit ${unit} is not a path under next/`);
        else if (!fileExists(unit)) findings.push(`${label}: unit ${unit} does not exist`);
      }
      if (known && state !== "none") {
        if (state === NOT_NEEDED) { if (unit !== null) findings.push(`${label}: state ${state} with a unit; a decision with nothing to build names none`); }
        else if (unit === null) findings.push(`${label}: state ${state} with no unit`);
      }
    }
  }
  for (const d of decisions) for (const t of d.was) {
    if (t === "") findings.push(`line ${d.line} "${d.title}": a Formerly line names no title`);
    else if (lineOf.has(t)) findings.push(`line ${d.line} "${d.title}": Formerly names "${t}", which is a decision now`);
  }
  if (decisions.length === 0) findings.push("the file holds no decision");
  const summary = `decision-map: ${decisions.length} decisions · state ${STATES.map((s) => `${s} ${states[s]}`).join(", ")} — ${findings.length === 0 ? "consistent" : `${findings.length} finding(s)`}`;
  return { findings, summary };
}

// ── A rename ──────────────────────────────────────────────────────────

/**
 * The file's text with the decision titled `from` retitled `to`, and
 * `from` kept in a Formerly line at the end of the decision's fields.
 * `error` is set, and the text unchanged, when `from` is not the title of
 * exactly one decision or `to` is a decision's title already.
 */
export function renameDecision(text: string, from: string, to: string): { text: string; error: string | null } {
  const { decisions } = parseDecisions(text);
  const hits = decisions.filter((d) => d.title === from);
  if (hits.length !== 1) return { text, error: `rename: ${hits.length} decisions titled "${from}"` };
  if (decisions.some((d) => d.title === to)) return { text, error: `rename: a decision titled "${to}" exists already` };
  const lines = text.split("\n");
  const at = hits[0].line - 1;
  lines[at] = `#### ${to}`;
  let last = at;
  for (let i = at + 1; i < lines.length && !lines[i].startsWith("#"); i++) if (FIELD.test(lines[i])) last = i;
  lines.splice(last + 1, 0, `- Formerly: ${from}`);
  return { text: lines.join("\n"), error: null };
}

// ── The cases of a decision ─────────────────────────────────────────

/** What this file reads of a corpus case: its id and the decisions it lists. */
export interface CaseDecisions { id: string; decisions?: readonly string[] }

/**
 * For each decision, the ids of the corpus cases that list it, in the
 * corpus's order. A case that still cites a title the decision had before
 * a rename counts for the decision. A title no decision has is reported in
 * `unknown`, with the cases that cite it.
 */
export function casesByDecision(rows: readonly Pick<Decision, "title" | "was">[], cases: readonly CaseDecisions[]): { byTitle: Map<string, string[]>; unknown: Map<string, string[]> } {
  const byTitle = new Map<string, string[]>(rows.map((r) => [r.title, []]));
  const now = new Map<string, string>();
  for (const r of rows) { now.set(r.title, r.title); for (const t of r.was ?? []) if (!now.has(t)) now.set(t, r.title); }
  const unknown = new Map<string, string[]>();
  for (const c of cases) {
    for (const t of new Set(c.decisions ?? [])) {
      const title = now.get(t);
      if (title === undefined) unknown.set(t, [...(unknown.get(t) ?? []), c.id]);
      else byTitle.get(title)!.push(c.id);
    }
  }
  return { byTitle, unknown };
}

// ── main ─────────────────────────────────────────────────────────────�

/** The decisions of the repository at `root`. */
export function readDecisions(root: string): Decision[] {
  return parseDecisions(fs.readFileSync(path.join(root, DECISIONS_PATH), "utf-8")).decisions;
}

/** The check of the repository at `root`. */
export function checkRepository(root: string): CheckResult {
  const file = path.join(root, DECISIONS_PATH);
  if (!fs.existsSync(file)) return { findings: [`${DECISIONS_PATH} does not exist`], summary: "decision-map: unreadable" };
  return checkDecisions(fs.readFileSync(file, "utf-8"), (rel) => fs.existsSync(path.join(root, rel)));
}

function main(): void {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
  const argv = process.argv.slice(2);
  const file = path.join(root, DECISIONS_PATH);

  if (argv.includes("--rename")) {
    const i = argv.indexOf("--rename");
    const [from, to] = [argv[i + 1], argv[i + 2]];
    if (!from || !to) { console.error("--rename takes two titles: the old and the new"); process.exit(1); }
    const r = renameDecision(fs.readFileSync(file, "utf-8"), from, to);
    if (r.error !== null) { console.error(r.error); process.exit(1); }
    fs.writeFileSync(file, r.text);
    console.log(`${DECISIONS_PATH}: "${from}" is now "${to}"`);
    return;
  }

  if (argv.includes("--cases")) {
    const decisions = readDecisions(root);
    const corpus = JSON.parse(fs.readFileSync(path.join(root, CASES_PATH), "utf-8")) as { cases: CaseDecisions[] };
    const { byTitle, unknown } = casesByDecision(decisions, corpus.cases);
    const title = argv[argv.indexOf("--cases") + 1];
    if (title !== undefined && !title.startsWith("--")) {
      const ids = byTitle.get(title);
      if (ids === undefined) { console.error(`"${title}" is no decision of ${DECISIONS_PATH}`); process.exit(1); }
      for (const id of ids) console.log(id);
      return;
    }
    for (const d of decisions) console.log(`${String(byTitle.get(d.title)!.length).padStart(5)}  ${d.title}`);
    const tested = decisions.filter((d) => byTitle.get(d.title)!.length > 0).length;
    console.log(`decision-map: ${tested} of ${decisions.length} decisions have a case of ${CASES_PATH}; ${unknown.size} cited title(s) are no decision`);
    return;
  }

  const { findings, summary } = checkRepository(root);
  if (!argv.includes("--summary")) for (const f of findings) console.log(f);
  console.log(summary);
  if (findings.length > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
