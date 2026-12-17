// A text read as the standard language, which whoever begins the reading names.
//
// Whose: the kernel stream (lane R). Chunks N1, N2b and N2d of
// docs/plans/book-pass.md section 7. The standard language is one
// notation over Allegretto's grammar, handed by whoever begins a reading
// (docs/records/book-pass/standard-notation-scope.md). The notation is
// next/ext/standard/lib/standard.alg: each form gives a call of a function of
// that module, by docs/records/book-pass/m4-types-seam.md section 2. The
// functions there are the least that lets a program run; the types
// extension replaces them. Each program states what it writes in
// `// expect:` lines, or the reason it is refuted in a `// refuted:` line.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import type { Made } from "./capabilities.js";
import { runFile, start, type Ran } from "./run.js";
import { shipped, STANDARD, standardBuilt } from "./shipped.js";
import { HANDED } from "./standard/configuration.js";

const DIR = "next/ext/standard";
const LANGUAGE = ["standard", "language"];
const programs = fs.readdirSync(DIR).filter((f) => f.endsWith(".main.alg")).sort();
/** The texts beside a program, and the notation of next/ext/examples/ratio.alg as if it were beside them. */
const reading = (file: string): string | undefined => {
  const at = fs.existsSync(file) ? file : path.dirname(file) === DIR && path.basename(file) === "ratio.alg" ? "next/ext/examples/ratio.alg" : undefined;
  return at === undefined ? undefined : fs.readFileSync(at, "utf8");
};
/**
 * The same, with the standard module's text beside the programs. The module ships built (next/ext/shipped.ts),
 * so a program finds it among the platform's and no text of it is read. A text beside a program hides the
 * platform's module: what a loader does with a language whose text it must read is tested with this.
 */
const withText = (file: string): string | undefined => (file === `${DIR}/standard.alg` ? fs.readFileSync(`${STANDARD}/standard.alg`, "utf8") : reading(file));
const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });

// A loading that reads the standard module's text builds the language, which takes more than a minute (measured
// 2026-12-16: 17.4 million steps). Two such loadings serve the tests that ask only what one loading did; each is
// made once, by the first test that asks. A test that needs a loading of its own still makes it.
const once = <T>(make: () => T): (() => T) => {
  let made: { readonly value: T } | undefined;
  return () => (made ??= { value: make() }).value;
};
/**
 * The program that imports a module, with the standard module's text and the module's beside it, in a directory
 * of its own: no language kept by another test is asked after. No one is told of the modules made.
 */
const loadedOnce = once(() => {
  const read: string[] = [];
  const texts: Record<string, string> = {
    "once/imports.main.alg": fs.readFileSync(`${DIR}/imports.main.alg`, "utf8"),
    "once/helper.alg": fs.readFileSync(`${DIR}/helper.alg`, "utf8"),
    "once/standard.alg": fs.readFileSync(`${STANDARD}/standard.alg`, "utf8"),
  };
  const r = runFile("once/imports.main.alg", (file) => (read.push(file), texts[file]), {}, undefined, LANGUAGE);
  return { r, read };
});
/** A program with the standard module's text beside it, and whoever runs it told of each module made. */
const loadedTold = once(() => {
  const made: Made[] = [];
  const r = runFile(`${DIR}/applies.main.alg`, withText, {}, (m) => made.push(m), LANGUAGE);
  return { r, made };
});

test("there are programs, and each states what it writes or why it is refuted", () => {
  assert.ok(programs.length >= 8, `${programs.length} programs`);
  for (const f of programs) assert.match(fs.readFileSync(path.join(DIR, f), "utf8"), /^\/\/ (expect|refuted): /m, f);
});

for (const file of programs)
  test(`${DIR}/${file}, read as the standard language: writes what it states, or is refuted as it states`, () => {
    const text = fs.readFileSync(path.join(DIR, file), "utf8");
    const expected = [...text.matchAll(/^\/\/ expect: (.*)$/gm)].map((m) => m[1]);
    const refuted = /^\/\/ refuted: (.*)$/m.exec(text)?.[1];
    const r = runFile(`${DIR}/${file}`, reading, {}, undefined, LANGUAGE);
    assert.deepEqual(r.findings, [], told(r));
    assert.equal(r.refuted, refuted, told(r));
    assert.deepEqual(r.lines, expected, told(r));
  });

test("what a text is read as is whoever begins the reading's to say: the same text read as Allegretto means something else", () => {
  const r = runFile(`${DIR}/first.main.alg`, reading);
  assert.deepEqual(r.findings, [], told(r));
  // Allegretto's `+` is the integer operation, and its literal carries nothing: the first line asked for a type refuses.
  assert.deepEqual(r.lines, ["3"], told(r));
  assert.equal(r.refuted, "a value with no type: no function of the standard language made it", told(r));
});

test("the notation's own module is read as Allegretto, and a text beside the program as the program is", () => {
  const { r, read } = loadedOnce();
  assert.deepEqual(r.lines, ["abab", "8"], told(r));
  // `standard.alg` writes `a + b` for the sum of two numbers. Read as the language it defines, that would be a
  // call of its own `sum`, for ever. `helper.alg` writes `x + x`, and gives a text doubled: it is read as the language.
  assert.ok(read.includes("once/standard.alg") && read.includes("once/helper.alg"), read.join(", "));
});

test("a language that names no module, or a value that is no notation, is a finding and nothing runs", () => {
  const none = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["nowhere", "language"]);
  assert.deepEqual(none.lines, [], told(none));
  assert.equal(none.findings.length, 1, told(none));
  assert.match(none.findings[0], /the module nowhere is found neither as next\/ext\/standard\/nowhere\.alg nor among the platform's modules/, told(none));
  const wrong = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["standard", "literal"]);
  assert.deepEqual(wrong.lines, [], told(wrong));
  assert.equal(wrong.findings.length, 1, told(wrong));
  assert.match(wrong.findings[0], /is no notation: a notation is a list of changes to a grammar/, told(wrong));
});

// ---- The forms that add a rule (chunk N2d of docs/plans/book-pass.md) ----

/** A text read as the standard language, beside the programs. */
const inStandard = (text: string): Ran => runFile(`${DIR}/n2d.alg`, (file) => (file === `${DIR}/n2d.alg` ? text : reading(file)), {}, undefined, LANGUAGE);

test("`instanceof` and `subtypeof` are words: a name that begins with one is no sign", () => {
  const r = inStandard("capability output\nimport standard\nInt = standard.Int\noutput.write(standard.type_of(1 instanceofInt).name)\n");
  assert.deepEqual(r.lines, [], told(r));
  assert.equal(r.findings.length, 1, told(r));
  assert.match(r.findings[0], /no reading/, told(r));
});

test("a function that writes no type is Allegretto's function: it carries nothing, and no call is made for it", () => {
  const r = inStandard("capability output\nplain = (a, b) => a\noutput.write(int.text(count(carried(plain, `type, []))))\ntyped = (a: standard.Int, b) => a\noutput.write(int.text(count(carried(typed, `type, []))))\nimport standard\n");
  assert.deepEqual([r.lines, r.findings], [["0", "4"], []], told(r));
});

test("a text with a part in braces marks one of six bytes: any other is a finding, as in a text with none", () => {
  const r = inStandard('capability output\nn = 1\noutput.write("{n} \\q")\n');
  assert.deepEqual(r.lines, [], told(r));
  assert.equal(r.findings.length, 1, told(r));
  assert.match(r.findings[0], /a text marks a byte that is none of the six/, told(r));
});

test("`error e` and `F of v` take one operand, as a sign before an operand does", () => {
  // `error "a" ++ "b"` raises "a" and then joins: Error has no such method. `type of 1 == standard.Int` compares a type.
  const joined = inStandard('capability output\noutput.write(error of (error "a" ++ "b"))\n');
  assert.equal(joined.refuted, "no concat on Error", told(joined));
  const whole = inStandard('capability output\noutput.write(error of error ("a" ++ "b"))\n');
  assert.deepEqual([whole.lines, whole.findings], [["ab"], []], told(whole));
});

// ---- What a loading reads, and how often (chunk N2e of docs/plans/book-pass.md) ----

test("a loading reads the language's own text once, though the notation and the program's forms both need its module", () => {
  // In a directory of its own, so that no language kept by another test is asked after: the texts are a
  // program, the module it imports and the standard module's, as if beside each other there (`loadedOnce`).
  const { r, read } = loadedOnce();
  assert.deepEqual(r.findings, [], told(r));
  assert.equal(read.filter((f) => f === "once/standard.alg").length, 1, read.join(", "));
  assert.equal(read.filter((f) => f === "once/imports.main.alg").length, 1, read.join(", "));
});

test("the text of Allegretto's own functions is not read again at each loading: a short text loads in few steps", () => {
  const short = (line: string) => (file: string) => (file === "short.alg" ? `capability output\noutput.write("${line}")\n` : undefined);
  // The first run starts the kernel and prepares Allegretto's grammar; the second pays for its own text alone.
  runFile("short.alg", short("one"));
  const r = runFile("short.alg", short("two"));
  assert.deepEqual([r.lines, r.findings], [["two"], []], told(r));
  // 22,051 as built. Reading the own functions' text at every loading made it 807,430.
  assert.ok(r.steps < 100_000, `${r.steps} steps`);
});

// ---- A language kept between loadings (chunk N2e, second half) ----

test("a language is kept between loadings: a second text in it is loaded without its text being read by the engine again", () => {
  const short = (line: string) => (file: string) => (file === `${DIR}/kept.alg` ? `capability output\nimport standard\noutput.write(standard.type_of(${line}).name)\n` : reading(file));
  runFile(`${DIR}/kept.alg`, short("1"), {}, undefined, LANGUAGE);
  const r = runFile(`${DIR}/kept.alg`, short('"a"'), {}, undefined, LANGUAGE);
  assert.deepEqual([r.lines, r.findings], [["String"], []], told(r));
  // 3.9 million with the language read at every loading.
  assert.ok(r.steps < 400_000, `${r.steps} steps`);
});

test("a language kept is let go when a text read for it has changed", () => {
  const texts = (v: number) => (file: string) =>
    file === "kept/lang.alg" ? `export n = []\nexport v = ${v}\n` : file === "kept/main.alg" ? "capability output\nimport lang\noutput.write(int.text(lang.v))\n" : undefined;
  const first = runFile("kept/main.alg", texts(1), {}, undefined, ["lang", "n"]);
  assert.deepEqual([first.lines, first.findings], [["1"], []], told(first));
  const again = runFile("kept/main.alg", texts(1), {}, undefined, ["lang", "n"]);
  assert.deepEqual([again.lines, again.findings], [["1"], []], told(again));
  assert.ok(again.steps < first.steps, `${again.steps} steps where the first loading took ${first.steps}`);
  const changed = runFile("kept/main.alg", texts(2), {}, undefined, ["lang", "n"]);
  assert.deepEqual([changed.lines, changed.findings], [["2"], []], told(changed));
});

test("a language that is refused is not kept: each loading finds the refusal", () => {
  for (let i = 0; i < 2; i++) {
    const wrong = runFile(`${DIR}/first.main.alg`, reading, {}, undefined, ["standard", "literal"]);
    assert.equal(wrong.findings.length, 1, told(wrong));
    assert.match(wrong.findings[0], /is no notation: a notation is a list of changes to a grammar/, told(wrong));
  }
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

// By the maintainer's ruling of 2026-12-04 on PR #415: `none` is the standard language's word and not
// Allegretto's. The standard module is written in Allegretto and binds the name.
test("`none` is a name in Allegretto, and in the standard language the one value of the type None", () => {
  const texts: Record<string, string> = {
    [`${DIR}/named.alg`]: "capability output\nnone = 3\noutput.write(int.text(none + 1))\n",
    [`${DIR}/valued.alg`]: "capability output\nimport standard\noutput.write(standard.type_of(none).name)\n",
  };
  const read = (file: string): string | undefined => texts[file] ?? reading(file);
  const named = runFile(`${DIR}/named.alg`, read);
  assert.deepEqual([named.findings, named.lines], [[], ["4"]], told(named));
  // Read as the standard language the word is reserved: a text may not bind it.
  const bound = runFile(`${DIR}/named.alg`, read, {}, undefined, LANGUAGE);
  assert.match(bound.findings.join("\n"), /no reading at/, told(bound));
  const valued = runFile(`${DIR}/valued.alg`, read, {}, undefined, LANGUAGE);
  assert.deepEqual([valued.findings, valued.lines], [[], ["None"]], told(valued));
});

// ---- The standard language shipped built (chunk N2f of docs/plans/book-pass.md) ----

test("the standard module ships built: a program read as the standard language is given it with no text of it read", () => {
  const read: string[] = [];
  const made: string[] = [];
  const r = runFile(`${DIR}/first.main.alg`, (file) => (read.push(file), reading(file)), {}, (m) => made.push(m.identity), LANGUAGE);
  assert.deepEqual(r.findings, [], told(r));
  assert.deepEqual(r.lines, [...fs.readFileSync(`${DIR}/first.main.alg`, "utf8").matchAll(/^\/\/ expect: (.*)$/gm)].map((m) => m[1]), told(r));
  // The loader looks beside the program first, and finds no text there. Nothing of the library is read.
  assert.ok(read.includes(`${DIR}/standard.alg`), read.join(", "));
  assert.ok(!read.some((f) => f.startsWith(STANDARD)), read.join(", "));
  // The one module made is the program's own.
  assert.equal(made.length, 1, made.join(", "));
});

test("the record shipped is the module the engine makes from the text: the two have one identity", () => {
  const shippedAs = standardBuilt().find((m) => m.name === "standard");
  assert.ok(shippedAs !== undefined);
  const { r, made } = loadedTold();
  assert.deepEqual(r.findings, [], told(r));
  // With its text beside the program the module is made from the text, first.
  assert.equal(made[0].identity, shippedAs.identity);
});

test("a first loading in the standard language pays for no reading of the language's own text", () => {
  // A kernel of its own, so that nothing is kept from another test. 570,028 steps as built for the first
  // program; 8.3 million where the standard module's text is read.
  const l = start(shipped());
  const before = l.steps();
  const loaded = l.load(`${DIR}/first.main.alg`, reading, undefined, LANGUAGE);
  assert.deepEqual("findings" in loaded ? loaded.findings : [], []);
  assert.ok(l.steps() - before < 1_500_000, `${l.steps() - before} steps`);
});

// ---- Reserved words and supplied names (docs/records/book-pass/reserved-words-and-shadowing.md, ruled 2026-12-04) ----

test("each language reserves only its own words: the standard language's seven are names in a text of Allegretto", () => {
  const words = ["when", "is", "of", "and", "error", "instanceof", "subtypeof"];
  const text = `capability output\n${words.map((w, i) => `${w} = ${i + 1}`).join("\n")}\noutput.write(int.text(${words.join(" + ")}))\n`;
  const read = (file: string): string | undefined => (file === `${DIR}/words.alg` ? text : reading(file));
  const plain = runFile(`${DIR}/words.alg`, read);
  assert.deepEqual([plain.findings, plain.lines], [[], ["28"]], told(plain));
  // Read as the standard language each is reserved: the first binding has no reading.
  const standard = runFile(`${DIR}/words.alg`, read, {}, undefined, LANGUAGE);
  assert.match(standard.findings.join("\n"), /no reading at/, told(standard));
});

test("a supplied name is resolved where the form is defined: a text that binds `then` and `claim` changes nothing of a function with types", () => {
  const head = "capability output\nimport standard\nInt = standard.Int\n";
  const half = "half(n: Int): Int => n / 2\noutput.write(standard.shown(half(10)))\n";
  const plain = inStandard(head + half);
  assert.deepEqual([plain.findings, plain.refuted, plain.lines], [[], undefined, ["5"]], told(plain));
  // Before the ruling the second text was refuted: its own `then` gave the claim and not the body.
  const bound = inStandard(`${head}then(a, b) => a\nclaim(a) => a\n${half}`);
  assert.deepEqual([bound.findings, bound.refuted, bound.lines], [[], undefined, ["5"]], told(bound));
  // The claims are still made: an argument of another type is refuted, with the text's own `claim` bound or not.
  const wrong = inStandard(`${head}claim(a) => a\nhalf(n: Int): Int => n / 2\noutput.write(standard.shown(half("a")))\n`);
  assert.equal(wrong.refuted, "a claim that is not true", told(wrong));
});

// The host holds the reading of the first text loaded in a language, and every later text in it is read
// after that one (docs/plans/reading-once.md section 3.4): what the two share from their first byte is
// taken, and not read again. Each program means what it means alone.
test("a program that begins as the first one loaded in its language reads the lines they share once, and runs the same", () => {
  const shared = Array.from({ length: 16 }, (_, i) => `after${i}(a: Int, b: Int): Int => a + b + ${i}\n`).join("");
  const run = (text: string): Ran => runFile(`${DIR}/zz_after.alg`, (file) => (file === `${DIR}/zz_after.alg` ? text : reading(file)), {}, undefined, LANGUAGE, HANDED);
  const first = run(`${shared}print(after1(1, 2))\n`);
  const sharing = run(`${shared}print(after2(1, 2))\n`);
  // The same lines after another first line: nothing is shared from the first byte, and all is read.
  const apart = run(`before(a: Int): Int => a\n${shared}print(after2(1, 2))\n`);
  // A line among the shared ones changed: what follows it is read again, and the change is seen.
  const changed = run(`${shared.replace("a + b + 2\n", "a + b + 20\n")}print(after2(1, 2))\n`);
  // A line of the first text read after it and found wrong is found where it stands.
  const wrong = run(`${shared}print(after3(1, "two"))\n`);
  // The same text under a name no text was loaded by: read alone.
  const wrongAlone = runFile(`${DIR}/zz_alone.alg`, (file) => (file === `${DIR}/zz_alone.alg` ? `${shared}print(after3(1, "two"))\n` : reading(file)), {}, undefined, LANGUAGE, HANDED);
  assert.deepEqual([first.lines, sharing.lines, apart.lines, changed.lines], [["4"], ["5"], ["5"], ["23"]]);
  assert.deepEqual([first.findings, sharing.findings, apart.findings, changed.findings], [[], [], [], []]);
  assert.deepEqual([wrong.lines, wrong.findings.map((f) => f.replace("zz_after", "zz_alone")), wrong.refuted], [wrongAlone.lines, wrongAlone.findings, wrongAlone.refuted]);
  // Loose: a count of steps is a measure of speed. Measured 2026-12-17 for twenty such lines: 293,575 steps read after, 1,050,699 alone.
  assert.ok(sharing.steps < 0.6 * apart.steps, `sharing its first lines: ${sharing.steps} steps; sharing none: ${apart.steps}`);
  assert.ok(changed.steps > sharing.steps && changed.steps < apart.steps, `with a line changed: ${changed.steps} steps; sharing all ${sharing.steps}, none ${apart.steps}`);
});

test("lines that hold a text with parts in braces are shared as other lines are, and a change inside such a text is seen", () => {
  const shared = Array.from({ length: 16 }, (_, i) => `said${i}(a: Int): String => "v{a} \\{x\\} and {a + ${i}}."\n`).join("");
  const run = (name: string, text: string): Ran => runFile(`${DIR}/${name}.alg`, (file) => (file === `${DIR}/${name}.alg` ? text : reading(file)), {}, undefined, LANGUAGE, HANDED);
  const first = run("zz_said", `${shared}print(said1(1))\n`);
  const sharing = run("zz_said", `${shared}print(said2(1))\n`);
  // The byte that stops the last run of a text changed, the run made longer, and a marked byte put in.
  const stopped = run("zz_said", `${shared.replace('{a + 2}."', '{a + 2}.{a}"')}print(said2(1))\n`);
  const longer = run("zz_said", `${shared.replace('{a + 2}."', '{a + 2}.!"')}print(said2(1))\n`);
  const marked = run("zz_said", `${shared.replace('{a + 2}."', '{a + 2}\\\\"')}print(said2(1))\n`);
  // Each of the five under a name no text was loaded by: read alone.
  const alone = [`${shared}print(said1(1))\n`, `${shared}print(said2(1))\n`, `${shared.replace('{a + 2}."', '{a + 2}.{a}"')}print(said2(1))\n`, `${shared.replace('{a + 2}."', '{a + 2}.!"')}print(said2(1))\n`, `${shared.replace('{a + 2}."', '{a + 2}\\\\"')}print(said2(1))\n`].map((text, i) => run(`zz_said_alone${i}`, text));
  const after = [first, sharing, stopped, longer, marked];
  assert.deepEqual(after.map((r) => [r.lines, r.findings, r.refuted]), alone.map((r) => [r.lines, r.findings, r.refuted]));
  assert.deepEqual([sharing.lines, stopped.lines, longer.lines, marked.lines], [["v1 {x} and 3."], ["v1 {x} and 3.1"], ["v1 {x} and 3.!"], ["v1 {x} and 3\\"]]);
  // Loose: a count of steps is a measure of speed. Measured 2026-12-17: 247,529 steps read after and 1,054,274
  // alone; with the run saying nothing, 853,645 and 1,573,545.
  assert.ok(sharing.steps < 0.4 * alone[1].steps, `sharing its first lines: ${sharing.steps} steps; read alone: ${alone[1].steps}`);
});
