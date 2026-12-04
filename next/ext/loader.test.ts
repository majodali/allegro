// The module loader written in Allegretto.
//
// Whose: the kernel stream (lane R). Chunk E9 of docs/plans/book-pass.md
// section 10: "a program of several files runs from its texts". The
// loader is next/ext/lib/loader.alg; it reads through the capability
// `files` and makes modules through the capability `modules`
// (next/ext/capabilities.ts), and next/ext/run.ts applies what it gives.
// The texts here are handed to `files` from a table, each under the name
// of its file.

import { test } from "node:test";
import assert from "node:assert/strict";
import { drive, type ReadText } from "../bootstrap/driver.js";
import { runFile, type Ran } from "./run.js";

const reading = (texts: Readonly<Record<string, string>>, refused: Readonly<Record<string, string>> = {}): ReadText => (file) =>
  Object.hasOwn(refused, file) ? { refused: refused[file] } : Object.hasOwn(texts, file) ? texts[file] : undefined;
const run = (file: string, texts: Readonly<Record<string, string>>, refused: Readonly<Record<string, string>> = {}): Ran => runFile(file, reading(texts, refused));
const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });

test("a program of several files runs from its texts: each module a text needs is loaded first", () => {
  const r = run("main.alg", {
    "main.alg": "capability output\nimport shapes\noutput.write(int.text(shapes.area(3, 4)))\n",
    "shapes.alg": "import sums\nexport area(w, h) => sums.twice(w * h) / 2\n",
    "sums.alg": "export twice(n) => n + n\n",
  });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["12"]);
});

test("a module is found beside the text that names it", () => {
  const texts = {
    "app/main.alg": "capability output\nimport helper\noutput.write(helper.word)\n",
    "app/helper.alg": 'export word = "beside"\n',
    "helper.alg": 'export word = "elsewhere"\n',
    "main.alg": "capability output\nimport helper\noutput.write(helper.word)\n",
  };
  assert.deepEqual(run("app/main.alg", texts).lines, ["beside"]);
  assert.deepEqual(run("main.alg", texts).lines, ["elsewhere"]);
});

test("one text is one module, however many texts import it: it is read once, and its statements happen once", () => {
  const texts: Record<string, string> = {
    "main.alg": "capability output\nimport left\nimport right\noutput.write(int.text(left.value + right.value))\n",
    "left.alg": "capability output\nimport shared\nexport value = shared.count + 1\n",
    "right.alg": "capability output\nimport shared\nexport value = shared.count + 2\n",
    "shared.alg": 'capability output\noutput.write("shared begins")\nexport count = 10\n',
  };
  const read: string[] = [];
  const r = runFile("main.alg", (file) => (read.push(file), texts[file]));
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["shared begins", "23"]);
  // The kernel would make one module of the text read twice; the loader does not read it twice.
  assert.deepEqual(read.sort(), ["left.alg", "main.alg", "right.alg", "shared.alg"]);
});

test("the module the loader gives is the bootstrap's, by identity", () => {
  const texts = {
    "main.alg": "capability output\nimport sums\nx = sums.twice(4)\noutput.write(int.text(x))\n",
    "sums.alg": "export twice(n) => n + n\n",
  };
  const r = run("main.alg", texts);
  const driven = drive(texts["main.alg"], "main.alg", reading(texts));
  assert.ok(driven.ok);
  assert.equal(r.identity, driven.records[driven.records.length - 1].identity);
  assert.match(r.identity ?? "", /^sha256:[0-9a-f]{64}$/);
  assert.deepEqual(r.lines, ["8"]);
});

test("a module found neither beside the text nor among the platform's is a finding, at the line that names it", () => {
  const r = run("main.alg", { "main.alg": "capability output\nimport nowhere\noutput.write(\"never\")\n" });
  assert.deepEqual(r.lines, []);
  assert.deepEqual(r.findings, ["main.alg: 2:1: the module nowhere is found neither as nowhere.alg nor among the platform's modules"]);
});

test("texts that need each other in a circle are refused, with the files of the circle", () => {
  const r = run("main.alg", {
    "main.alg": "capability output\nimport first\noutput.write(\"never\")\n",
    "first.alg": "import second\nexport a = 1\n",
    "second.alg": "import first\nexport b = 2\n",
  });
  assert.deepEqual(r.lines, []);
  assert.deepEqual(r.findings, ["first.alg: the texts need each other in a circle: first.alg, second.alg, first.alg"]);
  // A text that imports itself is the smallest circle.
  const self = run("main.alg", { "main.alg": "import main\nx = 1\n" });
  assert.deepEqual(self.findings, ["main.alg: the texts need each other in a circle: main.alg, main.alg"]);
});

test("a text that may not be read is a finding with the reason the capability gives, and is not looked for elsewhere", () => {
  const r = run("main.alg", { "main.alg": "capability output\nimport levels\noutput.write(\"never\")\n" }, { "levels.alg": "the file levels.alg leads outside the project" });
  assert.deepEqual(r.lines, []);
  assert.deepEqual(r.findings, ["levels.alg: the file levels.alg leads outside the project"]);
});

test("a platform module is found where the program has no text of that name, and the program's own text hides it", () => {
  const main = "capability output\nimport levels\noutput.write(spelling(levels.level(`sum, [\"+\"], `left).name))\n";
  const platform = run("main.alg", { "main.alg": main });
  assert.deepEqual(platform.findings, [], told(platform));
  assert.deepEqual(platform.lines, ["sum"]);
  const own = run("main.alg", { "main.alg": main, "levels.alg": "export level(name, signs, side) => {name: `mine}\n" });
  assert.deepEqual(own.lines, ["mine"], told(own));
});

test("a text that is not read, and one that is no module, are findings with the file and the place", () => {
  const unread = run("main.alg", { "main.alg": "capability output\nx = = 1\n" });
  assert.match(unread.findings.join("\n"), /^main\.alg: no reading at \d+$/);
  const unbound = run("main.alg", { "main.alg": "capability output\nx = 1\noutput.write(int.text(x + nowhere))\n" });
  assert.deepEqual(unbound.findings, ["main.alg: 3:27: the name nowhere is bound nowhere in the text"]);
  // A finding in a text that is imported names that text.
  const inner = run("main.alg", { "main.alg": "capability output\nimport broken\noutput.write(\"never\")\n", "broken.alg": "export f() => nowhere\n" });
  assert.deepEqual(inner.findings, ["broken.alg: 1:15: the name nowhere is bound nowhere in the text"]);
  // And there is no text of the name asked for.
  assert.deepEqual(run("absent.alg", {}).findings, ["absent.alg: there is no such text"]);
});

test("the kernel's names a text may write are handed to the loader: `specialize` and `sample` are names, and a word that is none is not", () => {
  const r = run("main.alg", { "main.alg": "capability output\nf(n) => n + 1\ng = specialize(f, [2])\noutput.write(int.text(g()))\n" });
  assert.deepEqual(r.findings, [], told(r));
  const none = run("main.alg", { "main.alg": "capability output\nx = madeup(1)\n" });
  assert.deepEqual(none.findings, ["main.alg: 2:5: the name madeup is bound nowhere in the text"]);
});

// ---- What a text is handed ----
//
// By the maintainer's ruling of 2026-12-04 (docs/records/book-pass/m4-types-slice.md §8, rulings 2 and 3):
// whoever begins a loading says what every text is handed that it does not write. With nothing handed a text
// declares all it uses.

const HANDED = "capability output\nimport talk\nsay = talk.say\n";
const TALK = "capability output\nexport say(t) => output.write(t ++ \"!\")\n";
const handed = (file: string, texts: Readonly<Record<string, string>>, lines: string | null = HANDED): Ran =>
  runFile(file, reading({ "talk.alg": TALK, ...texts }), {}, undefined, [], lines ?? undefined);

test("a text is handed lines it does not write: a capability, a module and a name, as if it wrote them first", () => {
  const r = handed("main.alg", { "main.alg": "say(\"hi\")\n" });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["hi!"]);
  // With nothing handed the same text names something no line binds.
  const bare = handed("main.alg", { "main.alg": "say(\"hi\")\n" }, null);
  assert.deepEqual(bare.findings, ["main.alg: 1:1: the name say is bound nowhere in the text"]);
});

test("a line the text writes itself is the only one: its own binding, its own capability and its own import stand", () => {
  const own = handed("main.alg", { "main.alg": "say(t) => output.write(\"mine \" ++ t)\nsay(\"hi\")\n" });
  assert.deepEqual(own.findings, [], told(own));
  assert.deepEqual(own.lines, ["mine hi"]);
  const declared = handed("main.alg", { "main.alg": "capability output\nimport talk\nsay(\"hi\")\noutput.write(\"own\")\n" });
  assert.deepEqual(declared.findings, [], told(declared));
  assert.deepEqual(declared.lines, ["hi!", "own"]);
  // A name the text binds may be one the lines import a module under: the text's is read.
  const hidden = handed("main.alg", { "main.alg": "talk = {say: t => output.write(\"hidden \" ++ t)}\ntalk.say(\"hi\")\n" });
  assert.deepEqual(hidden.findings, [], told(hidden));
  assert.deepEqual(hidden.lines, ["hidden hi"]);
});

test("every text of the loading is handed the lines, and a module the lines import is handed nothing", () => {
  // `other` writes no import of `talk` and no capability, and uses both.
  const r = handed("main.alg", { "main.alg": "import other\nother.twice(\"w\")\n", "other.alg": "export twice(t) => say(t ++ t)\n" });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["ww!"]);
  // `talk` is handed nothing: were it handed the lines it would import itself. A name of the lines is not bound in it.
  const inside = handed("main.alg", { "main.alg": "say(\"hi\")\n", "talk.alg": "capability output\nexport say(t) => say(t)\nloud = talk\n" });
  assert.deepEqual(inside.findings, ["talk.alg: 3:8: the name talk is bound nowhere in the text"], told(inside));
});

test("a statement among the lines handed is left out, and a module they import that is nowhere is a finding", () => {
  const stated = handed("main.alg", { "main.alg": "say(\"hi\")\n" }, `${HANDED}say("not said")\n`);
  assert.deepEqual(stated.findings, [], told(stated));
  assert.deepEqual(stated.lines, ["hi!"]);
  const nowhere = handed("main.alg", { "main.alg": "x = 1\n" }, "import absent\n");
  assert.match(nowhere.findings.join("\n"), /the module absent is found neither as absent\.alg nor among the platform's modules/, told(nowhere));
});
