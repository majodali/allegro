// The types of the standard language in a file of their own, and the three kinds of member.
//
// Whose: the kernel stream (lane R). Chunk D0 of docs/plans/harness-decided-trials.md
// section 12, second part. The fourth harness-decided trial adds its tests here and in
// next/ext/standard/types.claims.alg: both are in its boundary.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { runFile, type Ran } from "./../run.js";
import { runStandard } from "./configuration.js";
import { standardNames } from "../shipped.js";

const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });
const under = (file: string): string | undefined => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined);
/** A text of Allegretto beside nothing: the standard language's modules are the platform's. */
const inAllegretto = (text: string): Ran => runFile("members/main.alg", (file) => (file === "members/main.alg" ? text : undefined));
const standard = (text: string): Ran => runStandard("members/main.alg", (file) => (file === "members/main.alg" ? text : undefined));

test("the standard language is three modules: what a value carries, the types, and the notation", () => {
  assert.deepEqual(standardNames(), ["standard", "types", "value"]);
});

test("the claims about the types hold, on the modules as shipped built", () => {
  const r = runFile("next/ext/standard/types.claims.alg", under);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["held"]], told(r));
});

// A type made here, with one member of each kind under names of its own, and one name under two kinds.
const PAIR = [
  "capability output",
  "import standard",
  "import value",
  "Pair = {name: \"Pair\", methods: {plus: (p, n) => value.typed(p[0] + p[1] + n, standard.Int), both: p => value.typed(0, standard.Int)}, computed: {first: p => value.typed(p[0], standard.Int), both: p => value.typed(1, standard.Int)}}",
  "pair = value.typed([3, 4], Pair)",
  "show(v) => output.write(standard.shown(v))",
].join("\n");

test("a computed member is worked out from the value when it is read, with no call", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`first))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3"]], told(r));
});

test("a method is given bound to the value: applied, it takes the value first and then the arguments written", () => {
  const r = inAllegretto(`${PAIR}\nbound = standard.member(pair, \`plus)\nshow(standard.applied(bound, [value.typed(10, standard.Int)]))\noutput.write(standard.type_of(bound).name)\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["17", "Function"]], told(r));
});

test("a computed member is found before a method of the same name, and a field of an object before both", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`both))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1"]], told(r));
  const o = standard("o = {shown: 7}\nprint(o.shown)\n");
  assert.deepEqual([o.findings, o.refuted, o.lines], [[], undefined, ["7"]], told(o));
});

test("a member of no kind refuses, and names the member and the type", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`absent))\n`);
  assert.equal(r.refuted, "no member absent on Pair", told(r));
});

test("in the standard language a method is read by its name and called: `x.shown()`, and the bound method kept and called later", () => {
  const r = standard("x = 41\nprint(x.shown())\nf = x.add\nprint(f(1))\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["41", "42"]], told(r));
});

test("Array.length is read with no call, and Object.keys is called: an Int, and the names in the order written", () => {
  const r = standard("a = [4, 5, 6]\nprint(a.length)\nk = {x: 1, y: 2}.keys()\nprint(k.length)\nprint(k.length + 1)\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "2", "3"]], told(r));
  const e = standard("print({}.keys().length)\n");
  assert.deepEqual([e.findings, e.refuted, e.lines], [[], undefined, ["0"]], told(e));
});
