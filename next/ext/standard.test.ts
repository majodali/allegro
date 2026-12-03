// A text read as a language that whoever begins the reading names.
//
// Whose: the kernel stream (lane R). Chunk N1 of
// docs/records/book-pass/standard-notation-scope.md, ruled 2026-12-02:
// the standard language is one notation over Allegretto's grammar, handed
// by whoever begins a reading. The texts of next/ext/standard/ are a
// stand-in for it: a notation that changes what a literal and two signs
// give, and the functions those parts call. Each program states what it
// writes in `// expect:` lines, or the reason it is refuted in a
// `// refuted:` line.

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
  assert.ok(programs.length >= 4, `${programs.length} programs`);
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
  // Allegretto's `+` is the integer operation, and its literal carries nothing.
  assert.deepEqual(r.lines, ["3", "unknown"], told(r));
  assert.equal(r.refuted, "int.add takes an integer of 64 bits", told(r));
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
  const wrong = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["standard", "sum"]);
  assert.deepEqual(wrong.lines, [], told(wrong));
  assert.equal(wrong.findings.length, 1, told(wrong));
  assert.match(wrong.findings[0], /is no notation: a notation is a list of changes to a grammar/, told(wrong));
});
