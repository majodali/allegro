// What the entry `allegro` shows of a result (B-196 (the rebuild's
// acceptance side), chunk Q14 (the commands), part 1). The launcher hands
// a result as plain data (`LaunchResult` of next/launch/launcher.ts); this
// file makes the lines a person reads of it. It adds no analysis: each
// line is made from the result alone.
//
// What it realises, from docs/plans/book-pass-inventory.md:
//   "A module's summary is the weakest strength among its claims": the
//    first thing shown of a module is one word, and the detail is one
//    flag away
//   "A tool reads a phase's result and adds no analysis of its own": each
//    word is the launcher's (`claimWord` and `summaryOf`)
//
// The modules' lines (`moduleLines`). One line for each module that has a
// claim with a place: the module's word, the file, and the count of its
// claims. The module is the claim's (`ClaimResult.module`), and where the
// kernel names none, the place's source stands for it. The file is the
// source of the place of the module's first claim. Each entry of one list
// is a claim. A claim is counted once though it is in both lists of a
// check (`claims` and `broader.claims`): an entry of the broader analysis
// is the claim of the program as written with the same key and place, as
// the shipped checks match them (next/launch/checks.ts). Its word is the weaker of its words in the two
// lists, in the order of `CLAIM_WORDS`: `refuted`, `undecided`,
// `waiting`, `assumed`, `sampled`, `decided`. A module's word is
// `summaryOf` of its claims, each the entry whose word is the weaker: one
// of the five words of `STRENGTHS`, where a claim that waits counts as
// undecided. After the count, where not every claim is decided, the
// counts by word, those above zero, in the order of `CLAIM_WORDS`:
// `3 claims: 1 refuted, 1 waiting, 1 decided`. The module run comes
// first: the last module of `restsOn.modules`, the module of the text
// given to the command. The others follow in the order their first claim
// is met, the program as written before the broader analysis. Claims
// with no place are no module's: where there are any, one last line counts
// them, with `(no place)` in the file's column. The columns are aligned,
// three spaces apart.
//
// The claims' lines (`claimLines`), for `--claims`. One line for each
// claim, counted as above, in the order of the modules' lines:
// `file:line:column: <word>`, where the line and column are the place's
// start. In a check, the list it is in follows: `(as written)`,
// `(broader)` or `(as written, broader)`. A claim with no place is
// written `(no place): <word>`, after the others.
//
// What was not gone into (`untouchedLines`), for `--untouched`. One line
// for each thing a check told and did not go into, with a place, in the
// order the result holds them: `file:line:column: <kind>`, and for a
// function the count of its parameters and whether a call opened it:
// `function, 1 parameter, called`. Those with no place are counted in one
// last line: `(no place): 2 untouched`. A result that is no check's has
// none.
//
// Host-neutral: no process, no fs, no Buffer.
//
// Tested by next/launch/present.test.ts.

import { CLAIM_WORDS, claimWord, summaryOf, type ClaimResult, type ClaimWord, type LaunchResult, type Strength } from "./launcher.js";

/** A claim's identity across the two lists of a check: its key and its place. */
const identity = (c: ClaimResult): string => JSON.stringify([c.key ?? null, c.at ?? null]);

/** The lists of a check a claim is in. */
type List = "as written" | "broader";

/** One claim, counted once: the entry whose word is the weaker, and the lists it is in. */
interface Counted {
  readonly claim: ClaimResult;
  readonly word: ClaimWord;
  readonly lists: readonly List[];
}

/** One module's claims, in the order met, and the file of its first claim. */
interface Group {
  readonly file: string;
  readonly claims: Counted[];
}

/**
 * Each claim of the result once, in the order met: the program as written
 * first. Each entry of one list is a claim of its own. An entry of the
 * broader analysis is the claim of the program as written that has its key
 * and its place, where one has, and is met anew otherwise.
 */
function counted(result: LaunchResult): Counted[] {
  const out: Array<{ claim: ClaimResult; word: ClaimWord; lists: List[] }> = [];
  const written = new Map<string, (typeof out)[number]>();
  for (const c of result.claims) {
    const entry = { claim: c, word: claimWord(c), lists: ["as written" as List] };
    out.push(entry);
    if (!written.has(identity(c))) written.set(identity(c), entry);
  }
  for (const c of result.broader?.claims ?? []) {
    const word = claimWord(c);
    const found = written.get(identity(c));
    if (found === undefined || found.lists.includes("broader")) {
      out.push({ claim: c, word, lists: ["broader"] });
      continue;
    }
    found.lists.push("broader");
    if (CLAIM_WORDS.indexOf(word) < CLAIM_WORDS.indexOf(found.word)) {
      found.claim = c;
      found.word = word;
    }
  }
  return out;
}

/** The claims with a place, by module, the module run first; and the claims with no place. */
function grouped(result: LaunchResult): { readonly groups: readonly Group[]; readonly placeless: readonly Counted[] } {
  const groups = new Map<string, Group>();
  const placeless: Counted[] = [];
  for (const c of counted(result)) {
    const at = c.claim.at;
    if (at === undefined) {
      placeless.push(c);
      continue;
    }
    const key = c.claim.module === undefined ? `source ${at.source}` : `module ${c.claim.module}`;
    let g = groups.get(key);
    if (g === undefined) {
      g = { file: at.source, claims: [] };
      groups.set(key, g);
    }
    g.claims.push(c);
  }
  const run = result.restsOn.modules[result.restsOn.modules.length - 1];
  const first = run === undefined ? undefined : groups.get(`module ${run}`);
  return { groups: first === undefined ? [...groups.values()] : [first, ...[...groups.values()].filter((g) => g !== first)], placeless };
}

/** `n claims`, and, where not every claim is decided, the counts by word above zero, in the order of `CLAIM_WORDS`. */
function counts(claims: readonly Counted[]): string {
  const head = `${claims.length} ${claims.length === 1 ? "claim" : "claims"}`;
  if (claims.every((c) => c.word === "decided")) return head;
  const by = CLAIM_WORDS.map((w) => [w, claims.filter((c) => c.word === w).length] as const).filter(([, n]) => n > 0);
  return `${head}: ${by.map(([w, n]) => `${n} ${w}`).join(", ")}`;
}

/** A module's word: `summaryOf` of its claims, each the entry whose word is the weaker. */
const wordOf = (claims: readonly Counted[]): Strength => summaryOf(claims.map((c) => c.claim));

/** Rows of cells as lines, each column but the last padded to its widest cell, the columns three spaces apart. */
function aligned(rows: ReadonlyArray<readonly string[]>): string[] {
  const widths = rows.reduce<number[]>((w, row) => row.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), []);
  return rows.map((row) => row.map((cell, i) => (i === row.length - 1 ? cell : cell.padEnd(widths[i]))).join("   "));
}

/** The modules' lines of a result: one for each module that has a claim with a place, and one last line for the claims with no place. */
export function moduleLines(result: LaunchResult): string[] {
  const { groups, placeless } = grouped(result);
  const rows = groups.map((g) => [wordOf(g.claims), g.file, counts(g.claims)]);
  if (placeless.length > 0) rows.push([wordOf(placeless), "(no place)", counts(placeless)]);
  return aligned(rows);
}

/** The claims' lines of a result: one for each claim, counted once, in the order of the modules' lines, those with no place last. */
export function claimLines(result: LaunchResult): string[] {
  const { groups, placeless } = grouped(result);
  const check = result.broader !== undefined;
  const lists = (c: Counted): string => (check ? ` (${c.lists.join(", ")})` : "");
  return [
    ...groups.flatMap((g) => g.claims.map((c) => `${c.claim.at!.source}:${c.claim.at!.start.line}:${c.claim.at!.start.column}: ${c.word}${lists(c)}`)),
    ...placeless.map((c) => `(no place): ${c.word}${lists(c)}`),
  ];
}

/** The lines of what a check told and did not go into: one for each with a place, and one last line counting those with none. */
export function untouchedLines(result: LaunchResult): string[] {
  const out: string[] = [];
  let placeless = 0;
  for (const u of result.untouched ?? []) {
    if (u.at === undefined) {
      placeless++;
      continue;
    }
    const what = u.kind === "function" ? `function, ${u.parameters} ${u.parameters === 1 ? "parameter" : "parameters"}, ${u.called ? "called" : "not called"}` : u.kind;
    out.push(`${u.at.source}:${u.at.start.line}:${u.at.start.column}: ${what}`);
  }
  if (placeless > 0) out.push(`(no place): ${placeless} untouched`);
  return out;
}
