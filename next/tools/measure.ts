// `npm run measure` prints what the code under `next/` measures, so that a
// clean-up can be chosen by numbers and its result shown by the same
// numbers (docs/plans/clean-up.md, "Code quality: measured before, and
// after"). It is not a gate and it changes nothing.
//
//   npx tsx next/tools/measure.ts                 every section
//   npx tsx next/tools/measure.ts --top 30        the lists, 30 long
//   npx tsx next/tools/measure.ts --json          the whole measure as JSON
//
// What it prints, for the TypeScript files git tracks under `next/`:
//   - lines by directory, code and tests apart, and the share of them that
//     are comment lines;
//   - the longest functions, and the functions nested deepest;
//   - blocks of lines that occur more than once;
//   - exports that no other file names, and those no file names at all;
//   - casts to `any`, casts through `unknown`, and annotations of `any`,
//     by file.
//
// How it reads a file. Each file is parsed alone with the TypeScript
// compiler's parser (`ts-compiler`, TypeScript 5: the gate's compiler,
// TypeScript 7, does not export a parser). Nothing is type-checked. So an
// export counts as used where its name occurs as a word in another file: a
// name used only through a re-export under another name is missed, and a
// name that is used is never reported as unused.
//
// A function's length is the lines from its first to its last. Its depth is
// the deepest nesting of blocks, loops, conditions, cases and functions
// inside it. A repeated block is WINDOW or more consecutive lines that
// occur in two places once blank lines and comment lines are dropped and
// each line is trimmed; lines of only punctuation do not start one.

import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync } from "node:child_process";
import ts from "ts-compiler";

/** The lines a repeated block must have. */
export const WINDOW = 8;

export interface FileMeasure {
  file: string;
  test: boolean;
  lines: number;
  commentLines: number;
  functions: FunctionMeasure[];
  exports: string[];
  casts: { asAny: number; throughUnknown: number; anyAnnotations: number };
}
export interface FunctionMeasure { file: string; name: string; line: number; lines: number; depth: number }
export interface Repeat { lines: number; places: { file: string; line: number }[] }
export interface ExportUse { file: string; name: string; inOwnFile: number; otherFiles: number; otherTestFilesOnly: boolean }

const isTest = (file: string): boolean => /\.test\.ts$/.test(file);

/** The directory a file is counted under: the first under `next/`, and `bootstrap/grammar2` apart. */
export function directoryOf(file: string): string {
  const parts = file.split("/");
  if (parts[0] !== "next") return parts[0];
  if (parts[1] === "bootstrap" && parts[2] === "grammar2") return "bootstrap/grammar2";
  return parts[1];
}

/** The lines of a text that hold nothing but comment, by the scanner. */
export function commentLineCount(text: string): number {
  const source = ts.createSourceFile("text.ts", text, ts.ScriptTarget.Latest, false);
  const kind: (undefined | "comment" | "code")[] = new Array(source.getLineStarts().length).fill(undefined);
  const lineOf = (pos: number): number => source.getLineAndCharacterOfPosition(pos).line;
  const mark = (from: number, to: number, what: "comment" | "code"): void => {
    for (let l = lineOf(from); l <= lineOf(Math.max(from, to - 1)); l++) if (what === "code" || kind[l] === undefined) kind[l] = what;
  };
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text);
  for (let t = scanner.scan(); t !== ts.SyntaxKind.EndOfFileToken; t = scanner.scan()) {
    if (t === ts.SyntaxKind.WhitespaceTrivia || t === ts.SyntaxKind.NewLineTrivia) continue;
    const isComment = t === ts.SyntaxKind.SingleLineCommentTrivia || t === ts.SyntaxKind.MultiLineCommentTrivia;
    mark(scanner.getTokenStart(), scanner.getTokenEnd(), isComment ? "comment" : "code");
  }
  return kind.filter((k) => k === "comment").length;
}

const NESTS = new Set([
  ts.SyntaxKind.IfStatement, ts.SyntaxKind.ForStatement, ts.SyntaxKind.ForOfStatement, ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.WhileStatement, ts.SyntaxKind.DoStatement, ts.SyntaxKind.SwitchStatement, ts.SyntaxKind.TryStatement,
  ts.SyntaxKind.CatchClause, ts.SyntaxKind.ConditionalExpression,
]);
const isFunction = (n: ts.Node): n is ts.FunctionLikeDeclaration =>
  ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n);

function nameOf(fn: ts.FunctionLikeDeclaration): string {
  if (fn.name !== undefined && (ts.isIdentifier(fn.name) || ts.isStringLiteral(fn.name) || ts.isPrivateIdentifier(fn.name))) return fn.name.text;
  const p = fn.parent;
  if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) return p.name.text;
  if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) return p.name.text;
  if (ts.isConstructorDeclaration(fn)) return "constructor";
  return "(unnamed)";
}

/** One file's measure, from its text alone. */
export function measureFile(file: string, text: string): FileMeasure {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lineOf = (pos: number): number => source.getLineAndCharacterOfPosition(pos).line + 1;
  const functions: FunctionMeasure[] = [];
  const exports: string[] = [];
  const casts = { asAny: 0, throughUnknown: 0, anyAnnotations: 0 };

  const depthUnder = (n: ts.Node): number => {
    let deepest = 0;
    n.forEachChild((c) => {
      const d = depthUnder(c) + (NESTS.has(c.kind) || isFunction(c) ? 1 : 0);
      if (d > deepest) deepest = d;
    });
    return deepest;
  };

  const visit = (n: ts.Node): void => {
    if (isFunction(n) && n.body !== undefined) {
      const first = lineOf(n.getStart(source)), last = lineOf(n.end);
      functions.push({ file, name: nameOf(n), line: first, lines: last - first + 1, depth: depthUnder(n.body) });
    }
    if (ts.isAsExpression(n)) {
      if (n.type.kind === ts.SyntaxKind.AnyKeyword) casts.asAny++;
      else if (ts.isAsExpression(n.expression) && n.expression.type.kind === ts.SyntaxKind.UnknownKeyword) casts.throughUnknown++;
    } else if (n.kind === ts.SyntaxKind.AnyKeyword && !ts.isAsExpression(n.parent)) casts.anyAnnotations++;
    n.forEachChild(visit);
  };
  visit(source);

  for (const s of source.statements) {
    const exported = ts.canHaveModifiers(s) && (ts.getModifiers(s) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!exported) continue;
    if (ts.isVariableStatement(s)) { for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) exports.push(d.name.text); }
    else if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isEnumDeclaration(s)) && s.name !== undefined) exports.push(s.name.text);
  }

  return { file, test: isTest(file), lines: text.length === 0 ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0), commentLines: commentLineCount(text), functions, exports, casts };
}

/** Blocks of WINDOW or more lines that occur in more than one place, longest first. */
export function repeats(texts: Map<string, string>, window: number = WINDOW): Repeat[] {
  type Line = { file: string; line: number; text: string };
  const kept = new Map<string, Line[]>();
  for (const [file, text] of texts) {
    const lines: Line[] = [];
    text.split("\n").forEach((raw, i) => {
      const t = raw.trim();
      if (t === "" || t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return;
      lines.push({ file, line: i + 1, text: t });
    });
    kept.set(file, lines);
  }
  const seen = new Map<string, { file: string; at: number }[]>();
  for (const [file, lines] of kept) {
    for (let i = 0; i + window <= lines.length; i++) {
      if (!/[A-Za-z0-9]/.test(lines[i].text)) continue;
      const key = lines.slice(i, i + window).map((l) => l.text).join("\n");
      const list = seen.get(key) ?? [];
      list.push({ file, at: i });
      seen.set(key, list);
    }
  }
  // A window that repeats is grown forward while every place agrees, and a window inside a longer one already told is dropped.
  const covered = new Set<string>();
  const out: Repeat[] = [];
  const keys = [...seen.entries()].filter(([, v]) => v.length > 1).sort((a, b) => a[1][0].file.localeCompare(b[1][0].file) || a[1][0].at - b[1][0].at);
  for (const [, places] of keys) {
    if (places.every((p) => covered.has(`${p.file}:${p.at}`))) continue;
    let length = window;
    for (;;) {
      const next = places.map((p) => kept.get(p.file)![p.at + length]?.text);
      if (next[0] === undefined || next.some((t) => t !== next[0])) break;
      if (places.some((p, i) => places.some((q, j) => i !== j && p.file === q.file && Math.abs(p.at - q.at) <= length))) break;
      length++;
    }
    for (const p of places) for (let k = 0; k <= length - window; k++) covered.add(`${p.file}:${p.at + k}`);
    out.push({ lines: length, places: places.map((p) => ({ file: p.file, line: kept.get(p.file)![p.at].line })) });
  }
  return out.sort((a, b) => b.lines * b.places.length - a.lines * a.places.length);
}

/** For each export of a file that is no test: how often its own file names it, and how many other files do. */
export function exportUses(files: FileMeasure[], texts: Map<string, string>): ExportUse[] {
  const out: ExportUse[] = [];
  for (const f of files) {
    if (f.test) continue;
    for (const name of f.exports) {
      const word = new RegExp(`(?<![\\w$])${name.replace(/[$]/g, "\\$")}(?![\\w$])`, "g");
      const others = [...texts].filter(([file, text]) => file !== f.file && word.test(text) && ((word.lastIndex = 0), true)).map(([file]) => file);
      out.push({ file: f.file, name, inOwnFile: (texts.get(f.file)!.match(word) ?? []).length, otherFiles: others.length, otherTestFilesOnly: others.length > 0 && others.every(isTest) });
    }
  }
  return out;
}

export interface Measure { files: FileMeasure[]; repeats: Repeat[]; exports: ExportUse[] }

/** The measure of the TypeScript files git tracks under `next/`. */
export function measureTree(root: string): Measure {
  const tracked = execFileSync("git", ["ls-files", "next"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".ts"));
  const texts = new Map(tracked.map((f) => [f, fs.readFileSync(path.join(root, f), "utf8")] as const));
  const files = [...texts].map(([f, t]) => measureFile(f, t));
  const own = new Map([...texts].filter(([f]) => directoryOf(f) !== "bootstrap/grammar2"));
  return { files, repeats: repeats(own), exports: exportUses(files.filter((f) => directoryOf(f.file) !== "bootstrap/grammar2"), texts) };
}

function report(m: Measure, top: number): string[] {
  const out: string[] = [];
  const pad = (s: string | number, n: number): string => String(s).padEnd(n);
  const lpad = (s: string | number, n: number): string => String(s).padStart(n);
  const share = (a: number, b: number): string => (b === 0 ? "-" : `${Math.round((100 * a) / b)}%`);

  out.push("Lines by directory", "");
  out.push(`${pad("directory", 20)}${lpad("files", 6)}${lpad("code", 8)}${lpad("comment", 9)}${lpad("tests", 8)}${lpad("comment", 9)}`);
  const dirs = [...new Set(m.files.map((f) => directoryOf(f.file)))].sort();
  const sum = (fs: FileMeasure[], k: "lines" | "commentLines"): number => fs.reduce((n, f) => n + f[k], 0);
  for (const d of [...dirs, "all"]) {
    const of = m.files.filter((f) => d === "all" || directoryOf(f.file) === d);
    const code = of.filter((f) => !f.test), tests = of.filter((f) => f.test);
    out.push(`${pad(d, 20)}${lpad(of.length, 6)}${lpad(sum(code, "lines"), 8)}${lpad(share(sum(code, "commentLines"), sum(code, "lines")), 9)}${lpad(sum(tests, "lines"), 8)}${lpad(share(sum(tests, "commentLines"), sum(tests, "lines")), 9)}`);
  }

  const fns = m.files.filter((f) => !f.test && directoryOf(f.file) !== "bootstrap/grammar2").flatMap((f) => f.functions);
  out.push("", `The longest functions (of ${fns.length}, tests apart)`, "");
  for (const f of [...fns].sort((a, b) => b.lines - a.lines).slice(0, top)) out.push(`${lpad(f.lines, 6)} lines  depth ${lpad(f.depth, 2)}  ${f.file}:${f.line} ${f.name}`);
  out.push("", "The functions nested deepest", "");
  for (const f of [...fns].sort((a, b) => b.depth - a.depth || b.lines - a.lines).slice(0, top)) out.push(`  depth ${lpad(f.depth, 2)}  ${lpad(f.lines, 5)} lines  ${f.file}:${f.line} ${f.name}`);
  const over = (n: number): number => fns.filter((f) => f.lines > n).length;
  out.push("", `Functions over 50 lines: ${over(50)} · over 100: ${over(100)} · over 200: ${over(200)}`);

  const repeated = m.repeats.reduce((n, r) => n + r.lines * (r.places.length - 1), 0);
  out.push("", `Repeated blocks of ${WINDOW} lines or more: ${m.repeats.length}, ${repeated} lines beyond the first of each`, "");
  for (const r of m.repeats.slice(0, top)) out.push(`${lpad(r.lines, 5)} lines × ${r.places.length}  ${r.places.map((p) => `${p.file}:${p.line}`).join("  ")}`);

  const nowhere = m.exports.filter((e) => e.otherFiles === 0 && e.inOwnFile <= 1);
  const ownOnly = m.exports.filter((e) => e.otherFiles === 0 && e.inOwnFile > 1);
  const testsOnly = m.exports.filter((e) => e.otherTestFilesOnly);
  out.push("", `Exports: ${m.exports.length} · named in no file at all: ${nowhere.length} · named in their own file only: ${ownOnly.length} · named by tests only: ${testsOnly.length}`, "");
  for (const e of nowhere) out.push(`  named nowhere  ${e.file} ${e.name}`);

  const cast = m.files.filter((f) => directoryOf(f.file) !== "bootstrap/grammar2");
  const total = (k: keyof FileMeasure["casts"], test: boolean): number => cast.filter((f) => f.test === test).reduce((n, f) => n + f.casts[k], 0);
  out.push("", `Casts, code: as any ${total("asAny", false)} · through unknown ${total("throughUnknown", false)} · any annotations ${total("anyAnnotations", false)}`);
  out.push(`Casts, tests: as any ${total("asAny", true)} · through unknown ${total("throughUnknown", true)} · any annotations ${total("anyAnnotations", true)}`, "");
  const weight = (f: FileMeasure): number => f.casts.asAny + f.casts.throughUnknown + f.casts.anyAnnotations;
  for (const f of cast.filter((f) => !f.test && weight(f) > 0).sort((a, b) => weight(b) - weight(a)).slice(0, top))
    out.push(`  as any ${lpad(f.casts.asAny, 3)} · through unknown ${lpad(f.casts.throughUnknown, 3)} · any ${lpad(f.casts.anyAnnotations, 3)}  ${f.file}`);
  return out;
}

function main(): void {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--top");
  const top = at >= 0 ? Number(argv[at + 1]) : 15;
  if (!Number.isInteger(top) || top < 1) { console.error("--top takes a whole number, 1 or more"); process.exit(1); }
  const unknown = argv.filter((a, i) => a.startsWith("--") && a !== "--top" && a !== "--json" || (!a.startsWith("--") && argv[i - 1] !== "--top"));
  if (unknown.length > 0) { console.error(`unknown argument: ${unknown[0]}`); process.exit(1); }
  const m = measureTree(root);
  if (argv.includes("--json")) { console.log(JSON.stringify(m)); return; }
  for (const line of report(m, top)) console.log(line);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
