// Tests of what the entry `allegro` shows of a result (B-196 (the
// rebuild's acceptance side), chunk Q14 (the commands), part 1):
// `moduleLines`, `claimLines` and `untouchedLines` of
// next/launch/present.ts, on results written by hand and on results the
// launcher gives. Run by `npm run test:next`, on the kernel `createKernel`
// of next/launch/kernel-variant.ts gives: the machine, and the reference
// where next/launch/reference-run.ts loads this file. The entry end to end
// is tested in next/launch/allegro.test.ts. Each test asserts what must be
// present, never a step count.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "fs";
import * as path from "path";
import type { Place } from "../kernel/interface.js";
import { encode, type SavedProgram } from "../kernel/saved-program.js";
import { drive } from "../bootstrap/driver.js";
import { createKernel } from "./kernel-variant.js";
import { launch, type ClaimResult, type LaunchResult, type UntouchedData } from "./launcher.js";
import { output } from "./output.js";
import { shippedChecks } from "./checks.js";
import { shipped } from "../prims/index.js";
import { claimLines, moduleLines, untouchedLines } from "./present.js";

const here = path.dirname(new URL(import.meta.url).pathname);

const placeAt = (source: string, line: number, column: number): Place => ({ source, start: { index: 0, line, column }, end: { index: 1, line, column: column + 1 } });
/** A claim written by hand: no evaluation counted but those given. */
const claim = (over: Partial<ClaimResult>): ClaimResult => ({ decided: 0, sampled: 0, assumed: 0, undecided: 0, refuted: 0, waiting: 0, reasons: [], restsOn: [], ...over });
/** A result written by hand, with the modules loaded in order, the module run last. */
const result = (claims: readonly ClaimResult[], more: Partial<LaunchResult> = {}, modules: readonly string[] = ["m-main"]): LaunchResult => ({
  claims,
  summary: "decided",
  restsOn: { kernel: "test", primitives: [], modules, capabilities: [] },
  refutations: [],
  ...more,
});

test("one line for each module: the module run first, though an imported module's claim is met first; its word, its file, its count", () => {
  const r = result(
    [
      claim({ key: "k1", module: "m-lib", at: placeAt("dir/library.alg", 2, 3), decided: 1 }),
      claim({ key: "k2", module: "m-main", at: placeAt("dir/main.alg", 3, 1), decided: 2 }),
      claim({ key: "k3", module: "m-main", at: placeAt("dir/main.alg", 4, 1), assumed: 1 }),
      claim({ key: "k4", module: "m-lib", at: placeAt("dir/library.alg", 5, 3), sampled: 1 }),
    ],
    {},
    ["m-lib", "m-main"],
  );
  assert.deepEqual(moduleLines(r), [
    "assumed   dir/main.alg      2 claims: 1 assumed, 1 decided",
    "sampled   dir/library.alg   2 claims: 1 sampled, 1 decided",
  ]);
});

test("a module whose every claim is decided shows the count alone; the columns are aligned to the widest word and file", () => {
  const r = result([
    claim({ key: "a", module: "m-main", at: placeAt("m.alg", 1, 1), decided: 1 }),
    claim({ key: "b", module: "m-other", at: placeAt("a-longer-name.alg", 1, 1), refuted: 1 }),
    claim({ key: "c", module: "m-third", at: placeAt("t.alg", 1, 1), undecided: 1 }),
  ]);
  const lines = moduleLines(r);
  assert.deepEqual(lines, [
    "decided     m.alg               1 claim",
    "refuted     a-longer-name.alg   1 claim: 1 refuted",
    "undecided   t.alg               1 claim: 1 undecided",
  ]);
  const column = (line: string, word: string) => line.indexOf(word);
  assert.equal(column(lines[0], "1 claim"), column(lines[1], "1 claim"));
  assert.equal(column(lines[1], "1 claim"), column(lines[2], "1 claim"));
});

test("a claim in both lists of a check is counted once, with the weaker of its two words; a claim that waits makes the module undecided", () => {
  const at = placeAt("main.alg", 6, 14);
  const r = result([claim({ key: "k", module: "m-main", at, decided: 1 }), claim({ key: "j", module: "m-main", at: placeAt("main.alg", 2, 1), decided: 1 })], {
    broader: { claims: [claim({ key: "k", module: "m-main", at, waiting: 1 }), claim({ key: "r", module: "m-main", at: placeAt("main.alg", 8, 3), refuted: 1 })], summary: "refuted" },
  });
  assert.deepEqual(moduleLines(r), ["refuted   main.alg   3 claims: 1 refuted, 1 waiting, 1 decided"]);
  assert.deepEqual(claimLines(r), ["main.alg:6:14: waiting (as written, broader)", "main.alg:2:1: decided (as written)", "main.alg:8:3: refuted (broader)"]);
  // The word the other way round: the weaker stands whichever list gives it.
  const flipped = result([claim({ key: "k", module: "m-main", at, waiting: 1 })], { broader: { claims: [claim({ key: "k", module: "m-main", at, decided: 1 })], summary: "decided" } });
  assert.deepEqual(moduleLines(flipped), ["undecided   main.alg   1 claim: 1 waiting"]);
  // Two claims of one place with different keys are two claims.
  const two = result([claim({ key: "k", module: "m-main", at, decided: 1 }), claim({ key: "other", module: "m-main", at, decided: 1 })]);
  assert.deepEqual(moduleLines(two), ["decided   main.alg   2 claims"]);
});

test("claims with no place are no module's: one last line counts them, aligned with the others", () => {
  const r = result([claim({ key: "a", module: "m-main", at: placeAt("main.alg", 1, 1), decided: 1 }), claim({ module: "m-main", waiting: 1 }), claim({ decided: 1 })]);
  assert.deepEqual(moduleLines(r), ["decided     main.alg     1 claim", "undecided   (no place)   2 claims: 1 waiting, 1 decided"]);
  assert.deepEqual(claimLines(r), ["main.alg:1:1: decided", "(no place): waiting", "(no place): decided"]);
  assert.deepEqual(moduleLines(result([claim({ decided: 1 })])), ["decided   (no place)   1 claim"]);
  assert.deepEqual(moduleLines(result([])), [], "no claim, no line");
});

test("a claim the kernel names no module for is counted with its place's source", () => {
  const r = result([claim({ key: "a", at: placeAt("x.alg", 1, 1), decided: 1 }), claim({ key: "b", at: placeAt("x.alg", 2, 1), sampled: 1 })]);
  assert.deepEqual(moduleLines(r), ["sampled   x.alg   2 claims: 1 sampled, 1 decided"]);
});

test("what a check told and did not go into: one line for each with a place, its kind, and for a function its parameters and whether a call opened it; those with no place counted", () => {
  const untouched: UntouchedData[] = [
    { kind: "function", parameters: 1, called: false, at: placeAt("main.alg", 2, 1) },
    { kind: "function", parameters: 2, called: true, at: placeAt("main.alg", 3, 1) },
    { kind: "binding", at: placeAt("main.alg", 4, 1) },
    { kind: "entry" },
    { kind: "argument" },
  ];
  assert.deepEqual(untouchedLines(result([], { untouched })), [
    "main.alg:2:1: function, 1 parameter, not called",
    "main.alg:3:1: function, 2 parameters, called",
    "main.alg:4:1: binding",
    "(no place): 2 untouched",
  ]);
  assert.deepEqual(untouchedLines(result([])), [], "a result that is no check's has none");
});

test("the lines of a result the launcher gives: a module and the module it imports, the module run first", async () => {
  const files: Record<string, string> = { lib: "export double(n) => sync\n  claim(n >= 0)\n  n * 2\n" };
  const r = drive("capability output\nimport lib\nclaim(1 == 1)\noutput.write(int.text(lib.double(21)))\n", "dir/main.alg", (file) => files[path.basename(file, ".alg")]);
  assert.ok(r.ok, r.ok ? "" : r.findings.map((f) => f.message).join("; "));
  const records = r.records.map((x) => JSON.parse(encode(x.program)) as SavedProgram);
  const outcome = await launch({ createKernel, program: records[records.length - 1], imports: records.slice(0, -1), configuration: { ceiling: ["output"] }, target: { capabilities: [output], primitives: shipped } });
  assert.equal(outcome.end.kind, "completed");
  const lines = moduleLines(outcome.result!);
  assert.equal(lines.length, 2, JSON.stringify(lines));
  assert.match(lines[0], /^decided   dir\/main\.alg  +\d+ claims?$/);
  assert.match(lines[1], new RegExp(`^decided   ${path.join("dir", "lib.alg").replace(/[./]/g, "\\$&")} +\\d+ claims?$`));
  for (const line of claimLines(outcome.result!)) assert.match(line, /^dir\/(main|lib)\.alg:\d+:\d+: decided$/);
});

test("the lines of a check the launcher gives: a claim refuted in a function nothing calls, and what was not gone into", async () => {
  const text = "capability output\nunused(n) => claim(1 == 2)\nx = 3 + 4\nclaim(1 == 1)\n";
  const r = drive(text, "main.alg", () => undefined);
  assert.ok(r.ok, r.ok ? "" : r.findings.map((f) => f.message).join("; "));
  const program = JSON.parse(encode(r.records[0].program)) as SavedProgram;
  const outcome = await launch({
    createKernel,
    program,
    checks: shippedChecks(),
    configuration: { ceiling: ["output"], phases: [{ name: "check", check: true, capabilities: [] }] },
    target: { capabilities: [output], primitives: shipped },
  });
  assert.equal(outcome.end.kind, "refuted");
  const result = outcome.result!;
  assert.match(moduleLines(result)[0], /^refuted   main\.alg   \d+ claims: 1 refuted/);
  assert.ok(claimLines(result).includes("main.alg:2:14: refuted (broader)"), JSON.stringify(claimLines(result)));
  assert.ok(claimLines(result).includes("main.alg:4:1: decided (as written)"), JSON.stringify(claimLines(result)));
  assert.ok(untouchedLines(result).includes("main.alg:3:5: binding"), JSON.stringify(untouchedLines(result)));
});

test("the file of lines reaches no host API", () => {
  const source = fs.readFileSync(path.join(here, "present.ts"), "utf8").replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(source, /\bprocess\.|from "fs"|from "path"|from "child_process"|\bBuffer\b|\bfetch\(/);
  assert.doesNotMatch(source, /^import (?!.*from "\.\/launcher\.js")/m, "it imports the launcher's types and words alone");
});
