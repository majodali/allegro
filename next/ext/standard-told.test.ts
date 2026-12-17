// Whoever asks to be told of each module made, of a program read as the standard language.
//
// These tests were in next/ext/standard.test.ts. Whoever is told keeps nothing of the language, so each
// loading here reads the standard module's text and builds the language: over a minute each. They are in a
// file of their own so that the gate runs them beside that file's tests and not after them
// (next/tools/test-shard.ts deals whole files into the shares).

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import type { Made } from "./capabilities.js";
import { runFile, type Ran } from "./run.js";
import { STANDARD, standardBuilt } from "./shipped.js";

const DIR = "next/ext/standard";
const LANGUAGE = ["standard", "language"];
/** The texts beside a program, and the notation of next/ext/examples/ratio.alg as if it were beside them. */
const reading = (file: string): string | undefined => {
  const at = fs.existsSync(file) ? file : path.dirname(file) === DIR && path.basename(file) === "ratio.alg" ? "next/ext/examples/ratio.alg" : undefined;
  return at === undefined ? undefined : fs.readFileSync(at, "utf8");
};
/** The same, with the standard module's text beside the programs: a text beside a program hides the platform's module. */
const withText = (file: string): string | undefined => (file === `${DIR}/standard.alg` ? fs.readFileSync(`${STANDARD}/standard.alg`, "utf8") : reading(file));
const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });
const once = <T>(make: () => T): (() => T) => {
  let made: { readonly value: T } | undefined;
  return () => (made ??= { value: make() }).value;
};
/** A program with the standard module's text beside it, and whoever runs it told of each module made. */
const loadedTold = once(() => {
  const made: Made[] = [];
  const r = runFile(`${DIR}/applies.main.alg`, withText, {}, (m) => made.push(m), LANGUAGE);
  return { r, made };
});

test("whoever asks to be told of each module made is told of the language's module at every loading", () => {
  // The first loading is the one made for the tests that ask what one loading did (`loadedTold`); the second is made here.
  for (let i = 0; i < 2; i++) {
    const made: string[] = [];
    const r = i === 0 ? loadedTold().r : runFile(`${DIR}/applies.main.alg`, withText, {}, (m) => made.push(m.identity), LANGUAGE);
    if (i === 0) made.push(...loadedTold().made.map((m) => m.identity));
    assert.deepEqual(r.findings, [], told(r));
    assert.equal(made.length, 2, made.join(", "));
  }
});

test("the record shipped is the module the engine makes from the text: the two have one identity", () => {
  const shippedAs = standardBuilt().find((m) => m.name === "standard");
  assert.ok(shippedAs !== undefined);
  const { r, made } = loadedTold();
  assert.deepEqual(r.findings, [], told(r));
  // With its text beside the program the module is made from the text, first.
  assert.equal(made[0].identity, shippedAs.identity);
});
