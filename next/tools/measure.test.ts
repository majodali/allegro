// Tests of the measuring script (next/tools/measure.ts): each thing it
// counts, on a small text whose counts are known by hand.

import { test } from "node:test";
import * as assert from "node:assert/strict";
import { commentLineCount, directoryOf, exportUses, measureFile, repeats } from "./measure.js";

test("a comment line holds nothing but comment; a line with code and a comment is code", () => {
  const text = ["// one", "const a = 1; // not one", "/* two", "   three */", "", "const b = /* inside */ 2;"].join("\n");
  assert.equal(commentLineCount(text), 3);
});

test("a function's lines run from its first to its last, and its depth is the deepest nesting in its body", () => {
  const text = [
    "export function outer(xs: number[]): number {", // 1
    "  let n = 0;",
    "  for (const x of xs) {",                        // depth 1
    "    if (x > 0) {",                               // depth 2
    "      n += x > 1 ? x : 1;",                      // depth 3
    "    }",
    "  }",
    "  return n;",
    "}",                                              // 9
    "const flat = (a: number): number => a + 1;",
  ].join("\n");
  const m = measureFile("next/x/a.ts", text);
  const outer = m.functions.find((f) => f.name === "outer")!;
  assert.deepEqual([outer.line, outer.lines, outer.depth], [1, 9, 3]);
  const flat = m.functions.find((f) => f.name === "flat")!;
  assert.deepEqual([flat.lines, flat.depth], [1, 0]);
});

test("a function inside a function adds one to the depth of the outer, and is measured itself", () => {
  const text = ["function a() {", "  const b = () => {", "    if (1) { return 2; }", "    return 3;", "  };", "  return b;", "}"].join("\n");
  const m = measureFile("next/x/a.ts", text);
  assert.equal(m.functions.find((f) => f.name === "a")!.depth, 2);
  assert.equal(m.functions.find((f) => f.name === "b")!.depth, 1);
});

test("exports are the names a file's own statements export; casts are counted by kind", () => {
  const text = [
    "export const A = 1, B = 2;",
    "export function f(): void {}",
    "export interface I { x: number }",
    "export type T = number;",
    "const hidden = 3;",
    "const c = (hidden as any) + (hidden as unknown as number);",
    "let d: any = c;",
  ].join("\n");
  const m = measureFile("next/x/a.ts", text);
  assert.deepEqual(m.exports, ["A", "B", "f", "I", "T"]);
  assert.deepEqual(m.casts, { asAny: 1, throughUnknown: 1, anyAnnotations: 1 });
  assert.equal(m.lines, 7);
  assert.equal(m.test, false);
  assert.equal(measureFile("next/x/a.test.ts", "").test, true);
});

test("a repeated block is found once at its full length, with every place, and comments and blank lines do not break it", () => {
  const block = ["const a = 1;", "const b = 2;", "const c = a + b;", "const d = c * 2;"];
  const one = ["start();", ...block, "end1();"].join("\n");
  const two = ["other();", block[0], "// a comment between", block[1], "", block[2], block[3], "end2();"].join("\n");
  const r = repeats(new Map([["a.ts", one], ["b.ts", two]]), 3);
  assert.equal(r.length, 1);
  assert.equal(r[0].lines, 4);
  assert.deepEqual(r[0].places, [{ file: "a.ts", line: 2 }, { file: "b.ts", line: 2 }]);
  assert.deepEqual(repeats(new Map([["a.ts", one], ["b.ts", "nothing();\nalike();"]]), 3), []);
});

test("an export's uses: its own file's count, the other files that name it as a word, and whether those are tests alone", () => {
  const texts = new Map([
    ["next/x/a.ts", "export const used = 1;\nexport const alone = 2;\nexport const tested = 3;\nexport const inside = 4;\nconsole.log(inside);"],
    ["next/x/b.ts", "import { used } from './a.js';\nconsole.log(used, unused, alonely);"],
    ["next/x/a.test.ts", "import { tested } from './a.js';"],
  ]);
  const files = [...texts].map(([f, t]) => measureFile(f, t));
  const uses = new Map(exportUses(files, texts).map((u) => [u.name, u]));
  assert.deepEqual([uses.get("used")!.otherFiles, uses.get("used")!.otherTestFilesOnly], [1, false]);
  assert.deepEqual([uses.get("alone")!.otherFiles, uses.get("alone")!.inOwnFile], [0, 1], "`alonely` is another word");
  assert.deepEqual([uses.get("tested")!.otherFiles, uses.get("tested")!.otherTestFilesOnly], [1, true]);
  assert.deepEqual([uses.get("inside")!.otherFiles, uses.get("inside")!.inOwnFile], [0, 2]);
});

test("a file is counted under its first directory below next/, and the earlier parser engine apart", () => {
  assert.equal(directoryOf("next/kernel/machine.ts"), "kernel");
  assert.equal(directoryOf("next/bootstrap/grammar2/engine.ts"), "bootstrap/grammar2");
  assert.equal(directoryOf("next/bootstrap/emit.ts"), "bootstrap");
});
