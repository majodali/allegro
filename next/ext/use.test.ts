// A text that changes the grammar it is read in.
//
// Whose: the kernel stream (lane R). Chunk E8 of docs/plans/book-pass.md
// section 10. Each text here is loaded by the loader written in
// Allegretto (next/ext/lib/loader.alg), which has the engine read it in
// turns with its grammar, and run by the kernel (next/ext/run.ts). The
// bootstrap reads none of them: it refuses `use`.
//
// (Since chunk E9 a finding names the file, `main.alg`, where it named
// the text, `main`: the loader works with files. The assertions on
// findings changed by that and by nothing else, but for a module found
// nowhere, which the loader words.)

import { test } from "node:test";
import assert from "node:assert/strict";
import { runTexts, type Ran } from "./run.js";

// These tests run on the machine alone. The reference kernel evaluates on the host's stack, which the engine
// outgrows, and next/kernel/reference.test.ts, which runs the kernel's tests on it, does not load this file.

/** A module with two notations and the functions their parts read. */
const RATIO = [
  "import change",
  "import grammar",
  "import levels",
  "export ratio(a, b) => {top: a, bottom: b}",
  "export doubled(a) => a + a",
  "from(name, at) => {k: `from, module: \"ratio\", name: name, at: at}",
  "made(sign, left, right, at) => {k: `apply, fn: from(\"ratio\", at), args: [left, right], at: at}",
  // `a :/ b`, binding tighter than a product.
  "export fractions = [change.level(`operators, levels.making(levels.after(levels.level(`ratio, [\":/\"], `left), [`product]), made))]",
  // `twice x`, a form of its own beside the others an operand may be.
  "twice = grammar.giving(grammar.seq([grammar.spaced(grammar.lit(\"twice\")), grammar.ref(`primary)]), (v, at) => {k: `apply, fn: from(\"doubled\", at), args: [v[1]], at: at})",
  "export doubling = [change.append(`primary, twice)]",
  // A notation that replaces a rule it did not add.
  "export greedy = [change.replace(`primary, grammar.lit(\"all\"))]",
  // A notation held inside a structure the module exports, and one that leaves the rule of a text's lines no lines.
  "export sets = {signs: fractions}",
  "export flat = [change.replace(`lines, grammar.ref(`line))]",
  // A notation that brings lines of its own that could change the grammar again.
  "export again = [change.append(`primary, grammar.turns(`primary, grammar.lit(\"x\"), grammar.lit(\";\"), v => []))]",
  "",
].join("\n");
const SHOW = 'show(r) => output.write(int.text(r.top) ++ "/" ++ int.text(r.bottom))\n';
const run = (main: string, more: Record<string, string> = {}): Ran => runTexts("main", { main, ratio: RATIO, ...more });
const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });

test("a text uses a notation: the lines after `use` are read in the grammar the notation changed", () => {
  const r = run(`capability output\n${SHOW}use ratio.fractions\nshow(1 :/ 2)\n`);
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["1/2"]);
});

test("the notation's sign binds where its level says: tighter than a product", () => {
  // 2 * 3 :/ 4 is 2 * (3 :/ 4): a number times a structure, which the primitive refuses when it is evaluated.
  const r = run("capability output\nuse ratio.fractions\nr = 2 * 3 :/ 4\noutput.write(int.text(r))\n");
  assert.deepEqual(r.findings, [], told(r));
  assert.ok(r.refuted !== undefined, told(r));
  const s = run("capability output\nuse ratio.fractions\nq = (2 * 3) :/ 4\noutput.write(int.text(q.top))\n");
  assert.deepEqual(s.lines, ["6"], told(s));
});

test("the text needs no import of the notation's module, and may bind the module's name itself", () => {
  const r = run(`capability output\n${SHOW}use ratio.fractions\nf(ratio) => 6 :/ ratio\nshow(f(3))\nratio = 5\nshow(ratio :/ ratio)\n`);
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["6/3", "5/5"]);
});

test("a text that also imports the module reads its bindings as ever", () => {
  const r = run(`capability output\nimport ratio\n${SHOW}use ratio.fractions\nshow(1 :/ 2)\nshow(ratio.ratio(3, 4))\n`);
  assert.deepEqual(r.lines, ["1/2", "3/4"], told(r));
});

test("a notation's part inside a function reads its module too", () => {
  const r = run(`capability output\n${SHOW}use ratio.fractions\ng = (a) => a :/ 2\nshow(g(9))\n`);
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["9/2"]);
});

test("the path after `use` is followed to its end", () => {
  const r = run(`capability output\n${SHOW}use ratio.sets.signs\nshow(1 :/ 2)\n`);
  assert.deepEqual(r.lines, ["1/2"], told(r));
});

test("a `use` on the last line of a text is still made: one that is refused refuses the text", () => {
  const r = run("capability output\noutput.write(\"never\")\nuse nowhere.signs\n");
  assert.deepEqual(r.lines, []);
  assert.deepEqual(r.findings, ["main.alg: 3:1: use nowhere: the module nowhere is found neither as nowhere.alg nor among the platform's modules"]);
});

test("a notation the text lets replace the rule of its lines leaves no lines to go on with, and is refused", () => {
  const r = run("capability output\nuse ratio.flat changing lines\noutput.write(\"never\")\n");
  assert.deepEqual(r.lines, []);
  assert.deepEqual(r.findings, ["main.alg: a change of the grammar left the rule of the lines being read no lines"]);
});

test("a notation does not reach back: its sign above the `use` line is no reading", () => {
  const r = run("capability output\nx = 1 :/ 2\nuse ratio.fractions\noutput.write(\"never\")\n");
  assert.deepEqual(r.lines, []);
  assert.match(r.findings.join("\n"), /^main.alg: no reading at \d+$/);
});

test("a `use` in a block ends with the block", () => {
  const inBlock = `capability output\n${SHOW}f() =>\n  use ratio.fractions\n  1 :/ 2\nshow(f())\n`;
  const r = run(inBlock);
  assert.deepEqual(r.lines, ["1/2"], told(r));
  const after = run(`${inBlock}show(3 :/ 4)\n`);
  assert.deepEqual(after.lines, []);
  assert.match(after.findings.join("\n"), /^main.alg: no reading at \d+$/);
});

test("a `use` at the top holds inside the blocks after it", () => {
  const r = run(`capability output\n${SHOW}use ratio.fractions\nf(a) =>\n  b = a :/ 2\n  b\nshow(f(7))\n`);
  assert.deepEqual(r.lines, ["7/2"], told(r));
});

test("a module holds several notations, and a text uses the ones it names", () => {
  const both = run("capability output\nuse ratio.fractions\nuse ratio.doubling\noutput.write(int.text((twice 4 :/ 1).top))\n");
  assert.deepEqual(both.lines, ["8"], told(both));
  const one = run("capability output\nuse ratio.doubling\noutput.write(int.text(twice 21))\nx = 1 :/ 2\n");
  assert.deepEqual(one.lines, []);
  assert.match(one.findings.join("\n"), /^main.alg: no reading at \d+$/);
});

// (Until 2026-12-03 a test here held that `use ratio.fractions` with no `changing` was refused: the notation adds to
// a rule that a rule in force tests cannot be read, and that was checked on the grammar. By the ruling on PR #324
// the text is checked and not the grammar, and the three tests below hold the rule that took its place.)
const PLUS = "import change\nimport grammar\nexport signs = [change.append(`prefixed, grammar.giving(grammar.seq([grammar.spaced(grammar.lit(\"+\")), grammar.ref(`prefixed)]), (v, at) => v[1]))]\n";
const CARRIED = "total =\n  1\n  + 2\noutput.write(int.text(total))\n";

test("a notation that only adds needs no `changing`, and leaves what the text meant before as it was", () => {
  const r = run(`capability output\n${SHOW}use ratio.fractions\nshow(1 :/ 2)\nx = 1 + 2\noutput.write(int.text(x))\n`);
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["1/2", "3"]);
  // A sign before an operand, in a line the grammar before could not read, and in one it read the same way.
  const plus = run("capability output\nuse plus.signs\ny = + 4\ntotal = 1 + 2\noutput.write(int.text(total + y))\n", { plus: PLUS });
  assert.deepEqual(plus.lines, ["7"], told(plus));
});

test("a notation that makes a line read otherwise than it read before is refused, with both readings shown", () => {
  // Without the notation the three lines are one expression carried over, 1 + 2. With a sign `+` before an operand
  // they are a block of two lines, and `total` would be 2 with nothing said: no reading is left beside it.
  const before = run(`capability output\n${CARRIED}`, { plus: PLUS });
  assert.deepEqual(before.lines, ["3"], told(before));
  const r = run(`capability output\nuse plus.signs\n${CARRIED}`, { plus: PLUS });
  assert.deepEqual(r.lines, []);
  assert.equal(r.findings.length, 1);
  assert.match(r.findings[0], /^main.alg: the line that ends at 5:6 reads one way before the change of the grammar and another after it\. Before: \(.*k:binary op:\+.*\) After: \(.*k:block.*\)$/);
});

test("with `changing` a notation means to change what a rule reads: the lines are not compared", () => {
  const r = run(`capability output\nuse plus.signs changing prefixed\n${CARRIED}`, { plus: PLUS });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["2"]);
  // And adding to a rule that a rule in force tests cannot be read is then checked on the grammar, as before: the rule is named, or it is refused.
  const unnamed = run("capability output\nuse ratio.fractions changing primary\noutput.write(\"never\")\n");
  assert.deepEqual(unnamed.findings, ["main.alg: 2:1: use ratio: the notation adds to the rule operators, which a rule in force tests cannot be read"]);
});

test("a notation that replaces a rule it did not add is refused, and allowed where the text names the rule", () => {
  const r = run("capability output\nuse ratio.greedy\noutput.write(\"never\")\n");
  assert.deepEqual(r.findings, ["main.alg: 2:1: use ratio: the notation changes the rule primary, which it did not add and the text does not name"]);
  // Named, the rule is replaced: an operand is the word `all` and nothing else, so a text literal is no reading.
  const named = run("capability output\nuse ratio.greedy changing primary\noutput.write(\"never\")\n");
  assert.match(named.findings.join("\n"), /^main.alg: no reading at \d+$/);
});

test("a notation cannot change the grammar again: lines that ask for a change are refused in what it brings, also where the text names the rule", () => {
  const r = run("capability output\nuse ratio.again changing primary\noutput.write(\"never\")\n");
  assert.deepEqual(r.findings, ["main.alg: 2:1: use ratio: the notation brings lines that change the grammar, in the rule primary: that right is the grammar's a reading began with"]);
});

test("the same notation used twice in one block conflicts with itself", () => {
  const r = run("capability output\nuse ratio.fractions\nuse ratio.fractions\noutput.write(\"never\")\n");
  assert.deepEqual(r.findings, ["main.alg: 3:1: use ratio: a change adds the level ratio, which the rule operators has"]);
});

test("what `use` names is a notation of a module whose text was handed", () => {
  const unknown = run("capability output\nuse nowhere.signs\noutput.write(\"never\")\n");
  assert.deepEqual(unknown.findings, ["main.alg: 2:1: use nowhere: the module nowhere is found neither as nowhere.alg nor among the platform's modules"]);
  const module = run("capability output\nuse ratio\noutput.write(\"never\")\n");
  assert.deepEqual(module.findings, ["main.alg: 2:1: use ratio: ratio is no notation: a notation is a list of changes to a grammar"]);
  const absent = run("capability output\nuse ratio.absent\noutput.write(\"never\")\n");
  assert.match(absent.findings.join("\n"), /^main.alg: 2:1: use ratio: the structure has no entry keyed absent$/);
});

test("a module that is used is read while the text is read, with its own `use` lines", () => {
  // `half` is written in the notation of `ratio`, and brings a notation of its own that reads its binding.
  const half = [
    "import change",
    "import grammar",
    "use ratio.fractions",
    "export half = 1 :/ 2",
    "export halves = [change.append(`primary, grammar.giving(grammar.spaced(grammar.lit(\"~half\")), (v, at) => {k: `from, module: \"half\", name: \"half\", at: at}))]",
    "",
  ].join("\n");
  const r = run(`capability output\n${SHOW}use half.halves\nshow(~half)\n`, { half });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["1/2"]);
  // A module does not pass a notation on: the text that uses `half` has no `:/`.
  const passed = run("capability output\nuse half.halves\nx = 1 :/ 2\n", { half });
  assert.match(passed.findings.join("\n"), /^main.alg: no reading at \d+$/);
  // Nor does importing a module bring its notation.
  const imported = run("capability output\nimport half\noutput.write(int.text(half.half.bottom))\n", { half });
  assert.deepEqual(imported.lines, ["2"], told(imported));
});

test("a notation whose form reads what a form in force reads gives two readings, which is refused", () => {
  // The word `six` is a name already: a notation that makes it an operand of its own leaves the text two ways to be read.
  const words = "import change\nimport grammar\nexport n = [change.append(`primary, grammar.giving(grammar.spaced(grammar.lit(\"six\")), (v, at) => {k: `int, value: 6, at: at}))]\n";
  const r = run("capability output\nuse words.n\nsix = 7\noutput.write(int.text(six))\n", { words });
  assert.deepEqual(r.lines, []);
  // The line's old reading is still among its readings, so the comparison with the grammar before lets it by.
  assert.deepEqual(r.findings, ["main.alg: the text reads two ways"]);
});

test("a notation that adds a line of a name and an expression leaves a later `use` one reading: `use` is no name", () => {
  const commands = [
    "capability output",
    "import change",
    "import grammar",
    "export said(what, v) => output.write(what ++ \" \" ++ int.text(v))",
    "line = grammar.giving(grammar.seq([grammar.guard(grammar.lit(\"output\"), false), grammar.ref(`name), grammar.ref(`expression)]), (v, at) => {header: false, k: `statement, expr: {k: `apply, fn: {k: `from, module: \"commands\", name: \"said\", at: at}, args: [{k: `text, bytes: v[1].name, at: at}, v[2]], at: at}, at: at})",
    "export empty = []",
    "export lines = [change.add(`name, grammar.giving(grammar.unless(grammar.spaced(grammar.run(\"a word\", \"az\")), `keywords), (v, at) => {name: v})), change.append(`line, line)]",
    "",
  ].join("\n");
  // `use commands.empty` would read as the word `use` and the expression `commands.empty` too, were `use` a name.
  const r = run(`capability output\nuse commands.lines\nshow 7\nuse commands.empty\ntell 2\n`, { commands });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["show 7", "tell 2"]);
});

test("a notation's terminal keeps a state in a part the notation adds, and in no part of the language's", () => {
  // `@@` is an operand that may be written once in a text: its terminal counts in a part of its own.
  const once = [
    "import change",
    "import class",
    "import grammar",
    "sign = grammar.stepper(\"@@\", `once, (text, at, n) => if grammar.byte(text, at) == 64 && grammar.byte(text, at + 1) == 64 && n == 0 then {read: 2, state: 1} else [], true, class.pairs(\"@@\"), false)",
    "export marks = [change.part(`once, 0), change.append(`primary, grammar.giving(sign, (v, at) => {k: `int, value: 1, at: at}))]",
    // The same terminal in the part Allegretto keeps its layout in, which the notation does not add.
    "intruder = grammar.stepper(\"@@\", `layout, (text, at, n) => [], true, class.pairs(\"@@\"), false)",
    "export intruding = [change.append(`primary, intruder)]",
    "",
  ].join("\n");
  const r = run("capability output\nuse once.marks\nx = @@\noutput.write(int.text(x + 1))\n", { once });
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, ["2"]);
  // The part ends with the block its `use` is in: two blocks that each use the notation each have their one sign.
  const blocks = run("capability output\nf() =>\n  use once.marks\n  @@\ng() =>\n  use once.marks\n  @@\noutput.write(int.text(f() + g()))\n", { once });
  assert.deepEqual(blocks.lines, ["2"], told(blocks));
  const again = run("capability output\nuse once.marks\nx = @@\ny = @@\n", { once });
  assert.match(again.findings.join("\n"), /^main.alg: no reading at \d+$/);
  const refused = run("capability output\nuse once.intruding\noutput.write(\"never\")\n", { once });
  assert.deepEqual(refused.findings, ["main.alg: 2:1: use once: the notation brings a terminal that reads or changes the part layout of the state, which it does not add, in the rule primary"]);
});

test("a module that uses itself, through another, is refused", () => {
  const a = "use b.n\nexport n = []\n";
  const b = "use a.n\nexport n = []\n";
  const r = run("capability output\nuse a.n\noutput.write(\"never\")\n", { a, b });
  assert.deepEqual(r.lines, []);
  // (Until chunk E9 the reader refused this in words of its own; the loader names the files of the circle.)
  assert.match(r.findings.join("\n"), /a\.alg: the texts need each other in a circle: a\.alg, b\.alg, a\.alg$/);
});

test("a notation is taken from an instance with no capability and no input", () => {
  // The notation needs nothing the module declares: it is read, and at the run the part it made is handed the text's own `output`.
  const loud = [
    "capability output",
    "import change",
    "import grammar",
    "export shout(t) => output.write(t ++ \"!\")",
    "export shouting = [change.append(`primary, grammar.giving(grammar.seq([grammar.spaced(grammar.lit(\"shout\")), grammar.ref(`primary)]), (v, at) => {k: `apply, fn: {k: `from, module: \"loud\", name: \"shout\", at: at}, args: [v[1]], at: at}))]",
    "",
  ].join("\n");
  const r = run("capability output\nuse loud.shouting\nshout \"hey\"\n", { loud });
  assert.deepEqual(r.lines, ["hey!"], told(r));
  // A text with no `output` cannot hand it on.
  const none = run("use loud.shouting\nshout \"hey\"\n", { loud });
  assert.match(none.findings.join("\n"), /loud declares the capability output, which this module neither holds under that name/);
  // A notation that reads an input of its module is no notation of a bare instance.
  const needy = "input signs\nimport change\nimport grammar\nexport n = [change.append(`primary, grammar.lit(signs))]\n";
  const refused = run("capability output\nuse needy.n\noutput.write(\"never\")\n", { needy });
  assert.match(refused.findings.join("\n"), /the input signs is not handed to a module read for its notation/);
});

// (Until chunk E9 this test held that a module with a key could not be used: only the kernel makes a key, and
// the loader was not written. The loader makes the module through the kernel, so the limit is gone.)
test("a module with a key can be used: the loader has the kernel make it, keys and all", () => {
  const keyed = [
    "key seal",
    "import change",
    "import grammar",
    "export sealed(v) => {[seal]: v, shown: 1}",
    "export opened(box) => box[seal]",
    "export boxes = [change.append(`primary, grammar.giving(grammar.seq([grammar.spaced(grammar.lit(\"~box\")), grammar.ref(`primary)]), (v, at) => {k: `apply, fn: {k: `from, module: \"keyed\", name: \"sealed\", at: at}, args: [v[1]], at: at}))]",
    "",
  ].join("\n");
  const r = run("capability output\nimport keyed\nuse keyed.boxes\nb = ~box 7\noutput.write(int.text(count(b)))\noutput.write(int.text(keyed.opened(b)))\n", { keyed });
  assert.deepEqual(r.findings, [], told(r));
  // The entry under the module's key is not counted, and the module's own function reads it.
  assert.deepEqual(r.lines, ["1", "7"]);
});

test("a text with no `use` is read as before, and a notation costs its module's reading once", () => {
  const plain = run("capability output\nx = 1\noutput.write(int.text(x))\n");
  assert.deepEqual(plain.lines, ["1"], told(plain));
  const used = run("capability output\nuse ratio.fractions\nx = 1\noutput.write(int.text(x))\n");
  assert.deepEqual(used.lines, ["1"], told(used));
  console.log(`# use: a text of three lines ${plain.steps} steps; the same with a use of a notation ${used.steps} steps`);
  // The lines after a `use` with no `changing` are read twice, in the grammar before it too.
  const forty = Array.from({ length: 40 }, (_, i) => `x${i} = ${i} + 1 * 2\n`).join("");
  const [long, longUsed, longNamed] = [run(`capability output\n${forty}`), run(`capability output\nuse ratio.fractions\n${forty}`), run(`capability output\nuse ratio.fractions changing operators\n${forty}`)];
  assert.deepEqual([long.findings, longUsed.findings, longNamed.findings], [[], [], []]);
  console.log(`# use: forty lines ${long.steps} steps; after a use ${longUsed.steps} steps; after a use with changing ${longNamed.steps} steps`);
});
