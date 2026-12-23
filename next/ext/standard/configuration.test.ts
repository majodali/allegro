// The usual configuration of the standard language, and the types score.
//
// Whose: the kernel stream (lane R). Chunk N3 of docs/plans/book-pass.md
// section 7, second part.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { runFile, type Ran } from "../run.js";
import { pinsOf, PROGRAMS, scored } from "../types-score.js";
import { HANDED, LANGUAGE, runStandard, TYPES } from "./configuration.js";

const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });
const one = (text: string) => (file: string): string | undefined => (file === "config/main.alg" ? text : undefined);

test("a program that writes no line above its first prints: it is handed `output`, the module and `print`", () => {
  const r = runStandard("config/main.alg", one('print(1 + 2)\nprint("a")\nprint(1 < 2)\n'));
  assert.deepEqual([r.findings, r.lines, r.refuted], [[], ["3", "a", "true"], undefined], told(r));
});

test("each type handed by name is bound, and is the standard module's type of that name", () => {
  // A type is not yet a value with a type, so two types are not compared with `==`: the types extension's.
  // Each name is asked whether 1 is of it, and the name it gives is the standard module's.
  // `Any` is handed since 2026-12-08, and 1 is of it as every value is.
  const r = runStandard("config/main.alg", one(`${TYPES.map((t) => `print(1 instanceof ${t})`).join("\n")}\nprint("a" instanceof String)\nx: Int = 1\nprint(x)\n`));
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, [...TYPES.map((t) => String(t === "Int" || t === "Any")), "true", "1"]], told(r));
});

test("a text that binds a name it is handed has its own", () => {
  const r = runStandard("config/main.alg", one('capability output\nprint(v) => output.write("mine")\nprint(1)\n'));
  assert.deepEqual([r.findings, r.lines], [[], ["mine"]], told(r));
});

test("the configuration is whoever begins the reading's, and no rule of the language: with nothing handed there is no `print`", () => {
  const r = runFile("config/main.alg", one("print(1)\n"), {}, undefined, LANGUAGE);
  assert.deepEqual(r.lines, [], told(r));
  assert.equal(r.findings.length, 1, told(r));
  assert.match(r.findings[0], /print/, told(r));
});

test("the lines handed write no statement: a text is handed bindings and header lines alone", () => {
  for (const line of HANDED.trim().split("\n")) assert.match(line, /^(capability [a-z]+|import [a-z]+|[A-Za-z]+(\(v\))? =>? .+)$/, line);
});

test("the types score: the five programs of the slice pin 96 lines, and tests/logical.alg runs whole as it is written", () => {
  assert.equal(PROGRAMS.reduce((n, f) => n + pinsOf(fs.readFileSync(f, "utf8")).length, 0), 96);
  const s = scored("next/corpus/programs/tests/logical.alg");
  assert.deepEqual([s.held, s.pins, s.lines, s.ended], [19, 19, 19, undefined], JSON.stringify(s));
});

test("the types score counts a pin only where the line at its place is the line pinned", () => {
  // tests/types.alg is refuted at `+` on two texts until the trial builds it: the pins before it hold, none after.
  const s = scored("next/corpus/programs/tests/types.alg");
  assert.equal(s.pins, 12, JSON.stringify(s));
  assert.ok(s.held >= 3 && s.held <= 12, JSON.stringify(s));
});
