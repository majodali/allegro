// A text read as the standard language, which whoever begins the reading names.
//
// Whose: the kernel stream (lane R). Chunks N1 and N2b of
// docs/plans/book-pass.md section 7. The standard language is one
// notation over Allegretto's grammar, handed by whoever begins a reading
// (docs/records/book-pass/standard-notation-scope.md). The notation is
// next/ext/standard/standard.alg: each form gives a call of a function of
// that module, by docs/records/book-pass/m4-types-seam.md section 2. The
// functions there are the least that lets a program run; the types
// extension replaces them. Each program states what it writes in
// `// expect:` lines, or the reason it is refuted in a `// refuted:` line.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { runFile, type Ran } from "./run.js";

const DIR = "next/ext/standard";
const LANGUAGE = ["standard", "language"];
const programs = fs.readdirSync(DIR).filter((f) => f.endsWith(".main.alg")).sort();
/** The texts beside a program, and the notation of next/ext/examples/ratio.alg as if it were beside them. */
const reading = (file: string): string | undefined => {
  const at = fs.existsSync(file) ? file : path.dirname(file) === DIR && path.basename(file) === "ratio.alg" ? "next/ext/examples/ratio.alg" : undefined;
  return at === undefined ? undefined : fs.readFileSync(at, "utf8");
};
const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });

test("there are programs, and each states what it writes or why it is refuted", () => {
  assert.ok(programs.length >= 8, `${programs.length} programs`);
  for (const f of programs) assert.match(fs.readFileSync(path.join(DIR, f), "utf8"), /^\/\/ (expect|refuted): /m, f);
});

for (const file of programs)
  test(`${DIR}/${file}, read as the standard language: writes what it states, or is refuted as it states`, () => {
    const text = fs.readFileSync(path.join(DIR, file), "utf8");
    const expected = [...text.matchAll(/^\/\/ expect: (.*)$/gm)].map((m) => m[1]);
    const refuted = /^\/\/ refuted: (.*)$/m.exec(text)?.[1];
    const r = runFile(`${DIR}/${file}`, reading, {}, undefined, LANGUAGE);
    assert.deepEqual(r.findings, [], told(r));
    assert.equal(r.refuted, refuted, told(r));
    assert.deepEqual(r.lines, expected, told(r));
  });

test("what a text is read as is whoever begins the reading's to say: the same text read as Allegretto means something else", () => {
  const r = runFile(`${DIR}/first.main.alg`, reading);
  assert.deepEqual(r.findings, [], told(r));
  // Allegretto's `+` is the integer operation, and its literal carries nothing: the first line asked for a type refuses.
  assert.deepEqual(r.lines, ["3"], told(r));
  assert.equal(r.refuted, "a value with no type: no function of the standard language made it", told(r));
});

test("the notation's own module is read as Allegretto, and a text beside the program as the program is", () => {
  const read: string[] = [];
  const r = runFile(`${DIR}/imports.main.alg`, (file) => (read.push(file), reading(file)), {}, undefined, LANGUAGE);
  assert.deepEqual(r.lines, ["abab", "8"], told(r));
  // `standard.alg` writes `a + b` for the sum of two numbers. Read as the language it defines, that would be a
  // call of its own `sum`, for ever. `helper.alg` writes `x + x`, and gives a text doubled: it is read as the language.
  assert.ok(read.includes(`${DIR}/standard.alg`) && read.includes(`${DIR}/helper.alg`), read.join(", "));
});

test("a language that names no module, or a value that is no notation, is a finding and nothing runs", () => {
  const none = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["nowhere", "language"]);
  assert.deepEqual(none.lines, [], told(none));
  assert.equal(none.findings.length, 1, told(none));
  assert.match(none.findings[0], /the module nowhere is found neither as next\/ext\/standard\/nowhere\.alg nor among the platform's modules/, told(none));
  const wrong = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["standard", "literal"]);
  assert.deepEqual(wrong.lines, [], told(wrong));
  assert.equal(wrong.findings.length, 1, told(wrong));
  assert.match(wrong.findings[0], /is no notation: a notation is a list of changes to a grammar/, told(wrong));
});

// ---- What a loading reads, and how often (chunk N2e of docs/plans/book-pass.md) ----

test("a loading reads the language's own text once, though the notation and the program's forms both need its module", () => {
  const read: string[] = [];
  const r = runFile(`${DIR}/first.main.alg`, (file) => (read.push(file), reading(file)), {}, undefined, LANGUAGE);
  assert.deepEqual(r.findings, [], told(r));
  assert.equal(read.filter((f) => f === `${DIR}/standard.alg`).length, 1, read.join(", "));
  assert.equal(read.filter((f) => f === `${DIR}/first.main.alg`).length, 1, read.join(", "));
});

test("the text of Allegretto's own functions is not read again at each loading: a short text loads in few steps", () => {
  const short = (line: string) => (file: string) => (file === "short.alg" ? `capability output\noutput.write("${line}")\n` : undefined);
  // The first run starts the kernel and prepares Allegretto's grammar; the second pays for its own text alone.
  runFile("short.alg", short("one"));
  const r = runFile("short.alg", short("two"));
  assert.deepEqual([r.lines, r.findings], [["two"], []], told(r));
  // 22,051 as built. Reading the own functions' text at every loading made it 807,430.
  assert.ok(r.steps < 100_000, `${r.steps} steps`);
});
