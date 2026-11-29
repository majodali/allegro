// The engine and the loader, built: the platform's modules as records.
//
// Whose: the kernel stream (lane R). Chunk E10 of docs/plans/book-pass.md
// section 10. The records are next/ext/built.ts; the saver is
// next/ext/save.ts; the command by which the engine builds the whole
// platform from its own texts is next/ext/build.ts, which takes some
// minutes and is no part of the suite. Here the same is done for small
// modules, and the parts are held one by one.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { drive, type ReadText } from "../bootstrap/driver.js";
import { createKernel } from "../kernel/create.js";
import { check2, encode, load, type SavedProgram } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { builtByEngine } from "./build.js";
import { platform, platformByBootstrap, platformNames, readPlatform, textsHash } from "./built.js";
import type { Made } from "./capabilities.js";
import { runFile, start } from "./run.js";
import { save } from "./save.js";

const nameOfPrimitive = (hash: string): string | undefined => [...shippedByName.values()].find((p) => p.hash === hash)?.name;
const reading = (texts: Readonly<Record<string, string>>): ReadText => (file) => (Object.hasOwn(texts, file) ? texts[file] : undefined);

test("the platform's modules are every text of the library that is no test, and the built records hold each once, after what it imports", () => {
  const names = platformNames();
  assert.ok(names.includes("loader") && names.includes("engine") && names.includes("allegretto") && names.includes("meaning"));
  assert.ok(names.every((n) => !n.endsWith(".test")));
  const built = platform();
  assert.deepEqual(built.modules.map((m) => m.name).sort(), names);
  // Each record imports only modules built before it.
  const seen = new Set<string>();
  for (const m of built.modules) {
    for (const d of m.record.declares) if (d.role === "module") assert.ok(seen.has(d.identity as string), `${m.name} imports ${d.name} before it is built`);
    seen.add(m.identity);
    assert.deepEqual(check2(m.record), [], m.name);
  }
});

test("the records are kept under a name that is a hash of the texts, and read again from there", () => {
  platform();
  const kept = readPlatform();
  assert.ok(kept !== undefined, "records were written for the texts as they are");
  assert.match(textsHash(), /^[0-9a-f]{32}$/);
  assert.ok(fs.readdirSync("dist/next-built").some((f) => f === `platform-${textsHash()}.json`));
  assert.deepEqual(kept.modules.map((m) => m.identity), platform().modules.map((m) => m.identity));
});

test("a loader started from records alone loads and runs a program, with a notation, and no text of the platform is read", () => {
  const read: string[] = [];
  const texts: Record<string, string> = {
    "main.alg": "capability output\nuse ratio.fractions\nhalf = 1 :/ 2\noutput.write(int.text(half.bottom))\n",
    "ratio.alg":
      "import change\nimport levels\nexport ratio(a, b) => {top: a, bottom: b}\nmade(sign, left, right, at) => {k: `apply, fn: {k: `from, module: \"ratio\", name: \"ratio\", at: at}, args: [left, right], at: at}\nexport fractions = [change.level(`operators, levels.making(levels.after(levels.level(`ratio, [\":/\"], `left), [`product]), made))]\n",
  };
  const r = runFile("main.alg", (file) => (read.push(file), texts[file]));
  assert.deepEqual(r.findings, []);
  assert.deepEqual(r.lines, ["2"]);
  // What was asked of `files`: the program's texts, and the platform's modules looked for beside them and not found.
  assert.ok(read.includes("main.alg") && read.includes("ratio.alg"));
  assert.ok(read.every((f) => !f.startsWith("next/")), `read ${read.join(", ")}`);
});

test("a record that is not the module it says it is stops the start", () => {
  const built = platform();
  const wrong = { ...built, modules: built.modules.map((m, i) => (i === 0 ? { ...m, identity: "sha256:" + "0".repeat(64) } : m)) };
  assert.throws(() => start(wrong), /is not the module it says it is/);
  assert.throws(() => start({ ...built, modules: built.modules.filter((m) => m.name !== "loader") }), /hold no loader|imports one not made|not made in this kernel/);
});

test("a function saved and loaded again is the same module by identity, with its places, and runs the same", () => {
  const texts = {
    "main.alg": "capability output\nkey seal\nimport sums\nbox = {[seal]: sums.twice(4), shown: `yes}\nf(a) =>\n  b = a + 1\n  b\noutput.write(int.text(box[seal] + f(1)))\n",
    "sums.alg": "export twice(n) => n + n\n",
  };
  const made: Made[] = [];
  const ran = runFile("main.alg", reading(texts), {}, (m) => made.push(m));
  assert.deepEqual(ran.lines, ["10"]);
  assert.equal(made.length, 2, "the two modules, the imported one first");
  const fresh = createKernel();
  const prims = new Map([...shippedByName.values()].map((p) => [p.hash, fresh.primitiveFunction(p)] as const));
  const started = start();
  // Saved from the kernel that made them: here a second loading, since each run's kernel is the runner's own.
  const again: Made[] = [];
  started.load("main.alg", reading(texts), (m) => again.push(m));
  const records = again.map((m) => save(started.k, m.fn, m.keys, m.declares, nameOfPrimitive));
  records.forEach((r) => assert.deepEqual(check2(r), []));
  const loaded = records.map((r) => load(fresh, JSON.parse(encode(r)) as SavedProgram, prims));
  assert.deepEqual(loaded.map((v) => fresh.moduleOf(v)), again.map((m) => m.identity));
  assert.equal(fresh.moduleOf(loaded[1]), ran.identity);
  // The record has the key slot, what the module declares, and the places of its parts.
  assert.equal(records[1].keys, 1);
  assert.deepEqual(records[1].declares.map((d) => `${d.role} ${d.name}`), ["capability output", "module sums"]);
  assert.ok(records[1].nodes.some((n) => n.k === "function" && n.at?.source === "main.alg" && n.at.start.line === 5));
  // The same module as the bootstrap's record of the same text.
  const driven = drive(texts["main.alg"], "main.alg", reading(texts));
  assert.ok(driven.ok);
  assert.equal(driven.records[driven.records.length - 1].identity, ran.identity);
  // And it runs: loaded in a kernel of its own, it writes what the program wrote.
  const lines: string[] = [];
  const write = fresh.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (lines.push(new TextDecoder().decode(c.bitsOf(a[0]).bytes)), c.structure([])) });
  fresh.evaluate(fresh.expression(loaded[1], [fresh.structure([[fresh.symbol("write"), write]])]), { steps: 1_000_000 });
  assert.deepEqual(lines, ["10"]);
});

test("what cannot be built again is not saved, and the reason says what", () => {
  const k = createKernel();
  const p = k.param("p");
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a) => a[0] });
  assert.throws(() => save(k, k.composedFunction([p], k.expression(say, [p])), 0, [{ role: "input", name: "p" }], nameOfPrimitive), /a capability has no record/);
  assert.throws(() => save(k, k.composedFunction([p], p), 0, [], nameOfPrimitive), /1 parameter\(s\), and 0 key slot\(s\) and 0 declaration\(s\)/);
});

test("the engine reads its own text and gives the engine: two modules of the platform, built from their texts, are the ones it was started from", () => {
  const from = platform();
  const built = builtByEngine(["set", "class"], from);
  assert.deepEqual(built.problems, []);
  for (const name of ["set", "class"]) {
    const mine = built.modules.find((m) => m.name === name);
    assert.ok(mine !== undefined, name);
    assert.equal(mine.identity, from.modules.find((m) => m.name === name)?.identity, name);
  }
});

test("the bootstrap's records and the records kept are the same modules", () => {
  const [boot, kept] = [platformByBootstrap(), platform()];
  assert.deepEqual(new Map(kept.modules.map((m) => [m.name, m.identity])), new Map(boot.modules.map((m) => [m.name, m.identity])));
});
