// The two emitters of Allegretto give the same module.
//
// The comparison is next/ext/modules.ts.
//
// Every `.alg` under next/ takes the engine and the meaning rules some
// minutes, as the comparison of the readers does (readers.test.ts). So
// the suite compares a part: the first milestone's programs, and a text
// for each thing an emitter does beyond one expression after another.
// The whole is compared by
//
//   npx tsx next/ext/modules.ts
//
// or by this file with ALLEGRO_MODULES=all.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { comparedModules, engineAhead, shownEmitted, type ComparedModule } from "./modules.js";
import { texts } from "./readers.js";

const ALL = process.env.ALLEGRO_MODULES === "all";
const M3 = "next/corpus/allegretto/m3/";
const PART = [
  ...texts("next/corpus/allegretto/m1"),
  // A module's key and an entry under it; a key another module's text imports.
  `${M3}keys.alg`,
  `${M3}import-key/box.alg`,
  `${M3}import-key/main.alg`,
  // An import that hands a value with `with`, one that withholds a capability, one nothing reads.
  `${M3}import-with/greeter.alg`,
  `${M3}import-with/main.alg`,
  `${M3}import-without/main.alg`,
  `${M3}import-unused/main.alg`,
  // A block, a block with sync before it, an arrow binding, a statement whose failure is dropped.
  `${M3}block-body.alg`,
  `${M3}sync-block.alg`,
  `${M3}arrow-binding.alg`,
  `${M3}dropped-failure.alg`,
  // The functions Allegretto writes for itself: those of failures and those of streams.
  `${M3}handle.alg`,
  `${M3}streams.alg`,
  // `!=`, a pipe, a claim that is not the last statement, and a module that exports some of its bindings and not others.
  `${M3}comparisons.alg`,
  `${M3}pipe.alg`,
  `${M3}claim-holds.alg`,
  `${M3}module-export.alg`,
  // Texts the bootstrap refuses, beside the first milestone's name bound nowhere: one no reader reads, one whose import is not found.
  `${M3}parse-error.alg`,
  `${M3}module-unknown.alg`,
];

// One kernel emits all the texts, once, and each test looks at its own.
const FILES = ALL ? texts("next") : PART;
let emitted: ComparedModule[] | undefined;
const all = (): ComparedModule[] => (emitted ??= comparedModules(FILES.map((file) => ({ file, text: fs.readFileSync(file, "utf8") }))).each);
const told = (c: ComparedModule): string =>
  `bootstrap: ${shownEmitted(c.bootstrap)}\nengine:    ${shownEmitted(c.engine)}${c.places === undefined ? "" : `\nplaces:    ${c.places}`}${c.warned === undefined ? "" : `\nwarnings:  ${c.warned}`}`;

FILES.forEach((file, i) =>
  test(`${file}: the bootstrap and the meaning rules give the same module by identity, or both refuse the text`, () => {
    const c = all()[i];
    assert.ok(c.same, told(c));
  }),
);

test("the part compared holds texts both emitters give a module for, and the three the bootstrap refuses", () => {
  const each = all().slice(0, PART.length);
  if (ALL) return;
  const refused = each.filter((c) => "refused" in c.bootstrap).map((c) => c.file);
  assert.deepEqual(refused, ["next/corpus/allegretto/m1/absent-name.alg", `${M3}parse-error.alg`, `${M3}module-unknown.alg`]);
  // The first is the emitter's own refusal, of a name bound nowhere: the meaning rules give the same words.
  assert.ok(each.find((c) => c.file.endsWith("absent-name.alg"))!.worded);
  // A comparison of nothing with nothing would pass: every other text has an identity, and no two the same.
  const identities = each.flatMap((c) => ("identity" in c.engine ? [c.engine.identity] : []));
  assert.equal(identities.length, PART.length - 3);
  assert.equal(new Set(identities).size, identities.length);
  assert.ok(identities.every((i) => /^sha256:[0-9a-f]{64}$/.test(i)));
  // A place is no part of an identity: the places of each module's parts were compared too, and there were some.
  assert.ok(each.filter((c) => "identity" in c.engine).every((c) => c.placed > 0 && c.places === undefined));
});

// Texts the corpus does not hold: each is refused by the bootstrap's emitter, and the meaning rules refuse it in the same words.
const LIBRARY = "capability output\ninput name\nexport greet() => output.write(name)\n";
const FAULTY: readonly (readonly [string, string, RegExp])[] = [
  ["a name bound nowhere", "x = y\nx\n", /the name y is bound nowhere in the text/],
  ["a name bound twice in the module", "x = 1\nx = 2\nx\n", /the name x is bound twice in one block/],
  ["a name bound twice in a block", "f(a) =>\n  b = a\n  b = 2\n  b\nf(1)\n", /the name b is bound twice in one block/],
  ["a parameter named twice is two findings of one name", "f(a) => a + q + r\nf(1)\n", /the name q is bound nowhere[^]*the name r is bound nowhere/],
  ["an import that hands what the module does not declare", "capability output\nimport library with name: \"a\", other: 1\nlibrary.greet()\n", /hands other with with, and library declares no capability or input other/],
  ["an import that hands a name twice", "capability output\nimport library with name: \"a\", name: \"b\"\nlibrary.greet()\n", /the import of library hands name twice/],
  ["an import that withholds what the module does not declare", "capability output\nimport library with name: \"a\" without timer\nlibrary.greet()\n", /withholds timer, and library declares no capability or input timer/],
  ["an import that both hands and withholds", "capability output\nimport library with name: \"a\" without name\nlibrary.greet()\n", /both hands and withholds name/],
  ["an import that withholds a name twice", "import library with name: \"a\" without output, output\nlibrary.greet()\n", /withholds output twice/],
  ["a declaration of the imported module that nothing meets", "import library\nlibrary.greet()\n", /library declares the capability output, which this module neither holds[^]*library declares the input name, which this module neither holds/],
  ["a block with no statement", "f(a) =>\n  b = a\nf(1)\n", /a block with no statement has no value/],
  ["a binding of a block that nothing in the block reads", "f(a) =>\n  b = a\n  c = b\n  b\nf(1)\n", /^[^\n]*the name c is bound in this block and nothing in the block reads it$/],
  ["a function of a block that only itself calls", "f(a) =>\n  g(n) => g(n)\n  a\nf(1)\n", /the name g is bound in this block and nothing in the block reads it/],
  // What the bootstrap's reader refuses after it has parsed: the meaning rules refuse it, since their tree holds it.
  ["a header line in a block", "f(a) =>\n  capability output\n  a\nf(1)\n", /the header line capability belongs at the top level of the module, not in a block/],
  ["export in a block", "f(a) =>\n  export b = a\n  b\nf(1)\n", /export marks a binding of the module, and this one is in a block inside it/],
  ["export of a function in a block", "f(a) =>\n  export g() => a\n  g()\nf(1)\n", /export marks a binding of the module, and this one is in a block inside it/],
  ["a statement above `x <- e` that uses x", "capability output\ncapability timer\noutput.write(int.text(x))\nx <- timer.after(1)\nx\n", /the statement at 3:1 needs x, which x <- … binds below it at 4:1/],
  ["a statement above `x <- e` that needs x through a function of the block", "capability output\ncapability timer\ng() => x\noutput.write(int.text(g()))\nx <- timer.after(1)\nx\n", /the statement at 4:1 needs x, which x <- … binds below it at 5:1/],
  ["a statement above `x <- e` that needs x through an import's with", "capability output\ncapability timer\nimport library with name: x\nlibrary.greet()\nx <- timer.after(1)\nx\n", /the statement at 4:1 needs x, which x <- … binds below it at 5:1/],
];
const reader = (file: string): string | undefined => (file.endsWith("library.alg") ? LIBRARY : undefined);
let faulty: ComparedModule[] | undefined;
const faults = (): ComparedModule[] => (faulty ??= comparedModules(FAULTY.map(([, text], i) => ({ file: `faulty/${i}.alg`, text })), reader).each);

FAULTY.forEach(([what, , message], i) =>
  test(`${what}: both emitters refuse the text, in the same words`, () => {
    const c = faults()[i];
    assert.ok("refused" in c.bootstrap && "refused" in c.engine, told(c));
    assert.match(c.bootstrap.refused.join("\n"), message);
    assert.deepEqual(c.engine.refused, c.bootstrap.refused);
  }),
);

test("a binding above `x <- e` that uses x is no finding: both emitters give the module", () => {
  const [c, own] = comparedModules(
    [
      { file: "above.alg", text: "capability timer\nf() =>\n  y = x\n  x <- timer.after(1)\n  y\nf()\n" },
      // The line `x <- e` may use x itself: only the lines above it are looked at.
      { file: "own.alg", text: "capability timer\nf() =>\n  x <- first(timer.after(1), x)\n  x\nf()\n" },
    ],
    reader,
  ).each;
  assert.ok(c.same && "identity" in c.engine, told(c));
  assert.ok(own.same && "identity" in own.engine, told(own));
});

// A warning does not refuse a text: both emitters give the module, and the same warnings, each at its place.
const unreadEffect = (name: string, capability: string): string => `nothing in this text reads the name ${name}, so the text never evaluates its value, which uses the capability ${capability}`;
const WARNED: readonly (readonly [string, string, readonly string[]])[] = [
  ["a binding of the module that nothing reads and that uses a capability", 'capability output\nx = output.write("a")\noutput.write("b")\n', [`2:1: ${unreadEffect("x", "output")}`]],
  [
    "a capability used through a function of the module and through a binding: the one nothing reads",
    'capability output\nshow(t) => output.write(t)\ninner = show("a")\nouter = inner\noutput.write("b")\n',
    [`4:1: ${unreadEffect("outer", "output")}`],
  ],
  ["a capability an imported module declares", 'capability output\nimport library with name: "a"\nx = library.greet()\noutput.write("b")\n', [`3:1: ${unreadEffect("x", "output")}`]],
  ["an import that withholds the capability uses none", 'import library with name: "a" without output\nx = library.greet()\n1\n', []],
  [
    "a binding a line reads, one marked export, a function, x <- e and a value that uses no capability",
    'capability output\nread = output.write("a")\nexport marked = output.write("b")\nf() => output.write("c")\nstarted <- output.write("d")\nplain = 1 + 1\noutput.write(read)\n',
    [],
  ],
  ["a binding only its own value reads", 'capability output\nx = first(output.write("a"), x)\noutput.write("b")\n', [`2:1: ${unreadEffect("x", "output")}`]],
  ["a module that declares no capability", "x = 1\ny = 2\n3\n", []],
];
let warned: ComparedModule[] | undefined;
WARNED.forEach(([what, , warnings], i) =>
  test(`${what}: both emitters give the module, and ${warnings.length === 0 ? "no warning" : "the same warning"}`, () => {
    const c = (warned ??= comparedModules(WARNED.map(([, text], n) => ({ file: `warned/${n}.alg`, text })), reader).each)[i];
    assert.ok(c.same && "identity" in c.engine, told(c));
    assert.deepEqual(c.warnings, warnings);
  }),
);

// Texts the bootstrap's reader refuses in words of its own, for a form that is not Allegretto's. The engine reads no
// such form, and says where its reading stopped. `use` it reads as a line that asks for a change of the grammar,
// and this comparison begins its readings with no one to take a change. `use` is tested where it is read,
// next/ext/use.test.ts.
const UNREAD: readonly (readonly [string, string, RegExp, RegExp])[] = [
  ["`and` for `&&`", "x = true and false\nx\n", /the keyword and is not a form of Allegretto/, /^no reading at 9$/],
  ["`or` for `||`", "x = true or false\nx\n", /the keyword or is not a form of Allegretto/, /^no reading at 9$/],
  ["a number in binary", "x = 0b101\nx\n", /the binary number 0b101 is not a form of Allegretto/, /^no reading at 5$/],
  ["`use`", "use thing\n1\n", /use thing brings a module's notation/, /^a line asks for a change of the grammar, and whoever began the reading takes none$/],
];
let unread: ComparedModule[] | undefined;
UNREAD.forEach(([what, , theirs, mine], i) =>
  test(`${what}: both refuse the text, each in its own words`, () => {
    const c = (unread ??= comparedModules(UNREAD.map(([, text], n) => ({ file: `unread/${n}.alg`, text })), reader).each)[i];
    assert.ok("refused" in c.bootstrap && "refused" in c.engine, told(c));
    assert.match(c.bootstrap.refused.join("\n"), theirs);
    assert.match(c.engine.refused.join("\n"), mine);
  }),
);

test("a difference between the emitters is found: one byte of a text changed gives another identity", () => {
  const [a, b] = comparedModules([
    { file: "a.alg", text: "x = 1\nx + 1\n" },
    { file: "b.alg", text: "x = 1\nx + 2\n" },
  ]).each;
  assert.ok(a.same && b.same && "identity" in a.engine && "identity" in b.engine);
  assert.notEqual(a.engine.identity, b.engine.identity);
});

// A text read by the engine may name `register` and `carried`, the names for metadata fields, where the
// bootstrap's emitter does not write them. Such a text is counted apart.
test("the engine is ahead of the bootstrap only where the bootstrap refused nothing but the two names for fields, and the engine made the module", () => {
  const [c] = comparedModules([{ file: "next/ext/examples/units.alg", text: fs.readFileSync("next/ext/examples/units.alg", "utf8") }]).each;
  // The bootstrap's emitter writes the two names: the two readers give this text the same identity, and the
  // engine is not ahead.
  assert.equal(c.same, true, `${shownEmitted(c.bootstrap)} | ${shownEmitted(c.engine)}`);
  assert.ok("identity" in c.engine && !engineAhead(c));
  const made = { identity: "sha256:0" } as ComparedModule["engine"];
  const refused = (...why: string[]) => ({ refused: why }) as ComparedModule["bootstrap"];
  const one = (bootstrap: ComparedModule["bootstrap"], engine: ComparedModule["engine"], same = false): ComparedModule => ({ file: "x.alg", bootstrap, engine, same, worded: false, placed: 0, warnings: [] });
  assert.ok(engineAhead(one(refused("the name register is bound nowhere in the text"), made)));
  // Another name, or another refusal beside it, is a difference.
  assert.ok(!engineAhead(one(refused("the name registered is bound nowhere in the text"), made)));
  assert.ok(!engineAhead(one(refused("the name carried is bound nowhere in the text", "the name x is bound nowhere in the text"), made)));
  // Where the engine refused too, or the bootstrap made a module, it is not ahead.
  assert.ok(!engineAhead(one(refused("the name carried is bound nowhere in the text"), refused("anything"))));
  assert.ok(!engineAhead(one(made, made)));
  assert.ok(!engineAhead(one(refused(), made)));
  assert.ok(!engineAhead(one(refused("the name carried is bound nowhere in the text"), made, true)));
});
