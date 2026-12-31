// Tests of the engine's reader:
// `readByEngine` of next/launch/engine-reader.ts. Each text is read on the
// reading kernel of this process, started from the shipped records, and
// the records it gives are launched by the launcher on a kernel
// `createKernel` of next/kernel/create.ts makes. Each asserts what must be present, never a step count or
// a duration.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { ReadText } from "../bootstrap/driver.js";
import { encode, load, type SavedProgram } from "../kernel/saved-program.js";
import type { Value } from "../kernel/interface.js";
import { shippedByName } from "../prims/index.js";
import { describeEngineFinding, readByEngine, type EngineReading } from "./engine-reader.js";
import { createKernel } from "../kernel/create.js";
import { launch, type LaunchOutcome } from "./launcher.js";
import { resolveOnTerminal, runTarget, terminalReport } from "./terminal.js";

/** A reader of the texts given, each by its file; undefined for any other. */
const texts = (given: Readonly<Record<string, string>>): ReadText => (file) => (Object.hasOwn(given, file) ? given[file] : undefined);

/** The records of a reading that gave records, as JSON round-trips them. */
function recordsOf(r: EngineReading): SavedProgram[] {
  assert.ok(r.ok, r.ok ? "" : r.findings.map(describeEngineFinding).join("; "));
  return r.records.map((x) => JSON.parse(encode(x.program)) as SavedProgram);
}

/** Launches the records as `allegro` does, the text's last. */
function launched(records: readonly SavedProgram[], phases: readonly string[] = ["run"]): Promise<LaunchOutcome> {
  const resolved = resolveOnTerminal({ phases }, undefined, undefined, true);
  return launch({
    createKernel,
    program: records[records.length - 1],
    imports: records.slice(0, -1),
    configuration: resolved.configuration,
    sources: resolved.sources,
    target: runTarget(terminalReport(() => {}).sink),
  });
}

test("a text of the standard language gives records the launcher runs: it prints what the text prints", async () => {
  const r = readByEngine("reader/main.alg", texts({ "reader/main.alg": 'print(1 + 2)\nprint("a")\nprint(1 < 2)\n' }));
  const records = recordsOf(r);
  const outcome = await launched(records);
  assert.deepEqual([outcome.end.kind, outcome.lines], ["completed", ["3", "a", "true"]], JSON.stringify(outcome.end));
  // The text's module is made by the reading; `standard`, which it is handed, is shipped.
  assert.ok(r.ok);
  assert.equal(r.records[r.records.length - 1].made, true);
  assert.ok(r.records.slice(0, -1).some((x) => !x.made), "a shipped module is among the records");
  assert.ok(records[records.length - 1].declares.some((d) => d.role === "capability" && d.name === "output"), "the text is handed capability output");
});

test("each module a record imports is given before it, each once: the records are in the order the launcher loads them", () => {
  const r = readByEngine("reader/main.alg", texts({ "reader/main.alg": "print(1 + 2)\n" }));
  const records = recordsOf(r);
  assert.ok(r.ok);
  const identities = r.records.map((x) => x.identity);
  assert.equal(new Set(identities).size, identities.length, "each record once");
  records.forEach((doc, i) => {
    for (const d of doc.declares)
      if (d.role === "module") assert.ok(identities.slice(0, i).includes(d.identity ?? ""), `record ${i + 1} imports ${d.name}, given before it`);
  });
});

test("a text beside the program that it imports gives its record too, made by the reading, and the program runs with it", async () => {
  const r = readByEngine(
    "reader/imports.alg",
    texts({ "reader/imports.alg": 'import helper\nprint(helper.twice(4))\nprint(helper.doubled("ab"))\n', "reader/helper.alg": "export twice(x) => x + x\nexport doubled(x) => x ++ x\n" }),
  );
  const records = recordsOf(r);
  assert.ok(r.ok);
  const helper = records[records.length - 1].declares.find((d) => d.role === "module" && d.name === "helper");
  assert.ok(helper?.identity !== undefined, "the program imports helper by identity");
  const given = r.records.find((x) => x.identity === helper.identity);
  assert.ok(given !== undefined && given.made, "helper's record is given, and the reading made it");
  assert.ok(given.program.nodes.some((n) => "at" in n && n.at?.source === "reader/helper.alg"), "helper's record carries places in its own file");
  const outcome = await launched(records);
  assert.deepEqual([outcome.end.kind, outcome.lines], ["completed", ["8", "abab"]], JSON.stringify(outcome.end));
});

test("a binding of a text of the standard language that nothing reads and that prints is a warning; the text is read, and the lines it is handed give none", () => {
  const warned = (text: string) => {
    const r = readByEngine("reader/main.alg", texts({ "reader/main.alg": text }));
    return r.ok ? r.warnings : r.findings;
  };
  const message = (name: string) => `nothing in this text reads the name ${name}, so the text never evaluates its value, which uses the capability output`;
  assert.deepEqual(warned('x = print("hi")\ny = [print("a"), 2]\nprint("end")\n'), [
    { file: "reader/main.alg", at: { line: 1, column: 1 }, message: message("x") },
    { file: "reader/main.alg", at: { line: 2, column: 1 }, message: message("y") },
  ]);
  // A line reads it; it has a type, so it is started at its line; it is marked export; its value prints nothing.
  assert.deepEqual(warned('x = print("hi")\nprint(x)\n'), []);
  assert.deepEqual(warned('k: String = print("hi")\nprint("end")\n'), []);
  assert.deepEqual(warned('export q = print("q")\nprint("end")\n'), []);
  assert.deepEqual(warned("limit = 3\nw = limit + 1\nprint(1)\n"), []);
});

test("a refused text gives findings, each with its file, written as the driver's are on the command line", () => {
  const free = readByEngine("reader/free.alg", texts({ "reader/free.alg": "print(zork)\n" }));
  assert.ok(!free.ok);
  assert.ok(free.findings.length > 0);
  const [f] = free.findings;
  assert.equal(f.file, "reader/free.alg");
  assert.deepEqual(f.at, { line: 1, column: 7 });
  assert.match(f.message, /zork/);
  assert.equal(describeEngineFinding(f), `reader/free.alg:1:7: ${f.message}`);
  // An import of a text that is not there: the finding is the importing text's.
  const missing = readByEngine("reader/missing.alg", texts({ "reader/missing.alg": "import nothere\nprint(1)\n" }));
  assert.ok(!missing.ok);
  assert.ok(missing.findings.some((x) => x.file === "reader/missing.alg" && /nothere/.test(x.message)), JSON.stringify(missing.findings));
  // A finding in the imported text names the imported text.
  const inner = readByEngine("reader/outer.alg", texts({ "reader/outer.alg": "import inner\nprint(inner.x)\n", "reader/inner.alg": "export x = zork\n" }));
  assert.ok(!inner.ok);
  assert.ok(inner.findings.some((x) => x.file === "reader/inner.alg"), JSON.stringify(inner.findings));
});

test("the record of the program, loaded into a fresh kernel after its imports, is the module the engine made, by identity", () => {
  const r = readByEngine(
    "reader/again.alg",
    texts({ "reader/again.alg": "import helper\nprint(helper.twice(2))\n", "reader/helper.alg": "export twice(x) => x + x\nexport doubled(x) => x ++ x\n" }),
  );
  const records = recordsOf(r);
  assert.ok(r.ok);
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const primitives = new Map(records.flatMap((doc) => doc.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  records.forEach((doc, i) => {
    const fn: Value = load(k, doc, primitives);
    assert.equal(k.moduleOf(fn), r.records[i].identity, `record ${i + 1}`);
  });
});
