// The tests of chunk T1 (docs/plans/trace-observer.md, sections 3 and 5): the recording of a pinned program
// is the one written down; a program prints the same in the same steps with the recorder and without; the
// page's stepping, as functions over a recording, gives the pinned answers; the page holds its recording.
//
// The pinned program is in Allegretto, the first notation, and not in the standard language: what the
// kernel tells of it changes only when the kernel or the notation does, and not with each change of the
// standard language's modules.
//
// Whose: the trace observer stream (lane T).

import assert from "node:assert/strict";
import { test } from "node:test";

import { runFile } from "../ext/run.js";
import { page } from "./build.js";
import { ahead, stopsOf, bodyOf, firstDifference, factsAt, openAt, specializations, tellsLapsed, between, frames, indent, isOwn, isProgram, kept, lineOf, marked, onLines, position, runTo, shown, sourceName, step, stepLine, stepOut, shownAt, stepOver, summary, topBindings, where } from "./page/model.js";
import { recorder } from "./record.js";
import { RECORDING_VERSION, refusal, type Recording } from "./recording.js";
import { live } from "./live.js";
import { recorded } from "./run.js";
import { comparedFor, evaluatedFor, stepped } from "./serve.js";

const FILE = "pinned/main.alg";
const TEXT = ["capability output", "f(n) => if n == 0 then 0 else f(n - 1)", "g(a) =>", "  b = a + 1", "  b * 2", "output.write(int.text(f(3)))", "output.write(int.text(g(4)))", ""].join("\n");

/** Every thing told of the pinned program, in order: where its part starts, its kind, and its line of words. */
const TOLD = [
  "6:1 call | output.write(int.text(f(3)))",
  "2:1 bound | f = f",
  "6:23 call | f(3)",
  "2:9 branch | else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | f(n - 1)",
  "2:9 branch | else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | f(n - 1)",
  "2:9 branch | else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | f(n - 1)",
  "2:9 branch | then: if n == 0 then 0 else f(n - 1)",
  "2:31 result | f(n - 1) = 0",
  "2:31 result | f(n - 1) = 0",
  "2:31 result | f(n - 1) = 0",
  "6:23 result | f(3) = 0",
  "6:1 effect | output.write: output.write(int.text(f(3)))",
  "- branch | then: if(same(kind(the unknown x), structure), if(same(count(the …",
  "- branch | then: if(same(count(the unknown x), 0), false, if(same(kind(…), s…",
  "6:1 result | output.write(int.text(f(3))) = false",
  "6:1 branch | else: output.write(int.text(f(3)))",
  "6:1 claim | decided: if(a function(output.write(int.text(f(3)))), false, true)",
  "7:1 call | output.write(int.text(g(4)))",
  "3:1 bound | g = g",
  "7:23 call | g(4)",
  "- bound | b = 5",
  "7:23 result | g(4) = 10",
  "7:1 effect | output.write: output.write(int.text(g(4)))",
  "- branch | then: if(same(kind(the unknown x), structure), if(same(count(the …",
  "- branch | then: if(same(count(the unknown x), 0), false, if(same(kind(…), s…",
  "7:1 result | output.write(int.text(g(4))) = false",
  "7:1 branch | else: output.write(int.text(g(4)))",
  "7:1 claim | decided: if(a function(output.write(int.text(g(4)))), false, true)",
];

const pinned = (): Recording => recorded(FILE, TEXT, { notation: "allegretto" });
const line = (r: Recording, i: number): string => `${where(r, r.things[i].at) || "-"} ${r.things[i].kind} | ${r.things[i].text}`;

test("the recording of the pinned program is the one written down", () => {
  const r = pinned();
  assert.equal(r.version, RECORDING_VERSION);
  assert.deepEqual(r.ended.printed, ["0", "10"]);
  assert.deepEqual(r.ended.findings, []);
  assert.equal(r.ended.refuted, undefined);
  assert.deepEqual(r.things.map((_, i) => line(r, i)), TOLD);
  assert.equal(r.told, undefined, "every thing told was kept");
  assert.deepEqual(r.sources[r.program], { name: FILE, text: TEXT });
});

test("a recording is closed: every value and source it names is in it, and it survives being written as JSON", () => {
  const r = pinned();
  const value = (at: number): void => assert.ok(Number.isInteger(at) && at >= 0 && at < r.values.length, `value ${at}`);
  const source = (at: number): void => assert.ok(at >= 0 && at < r.sources.length, `source ${at}`);
  for (const t of r.things) {
    if (t.at !== undefined) source(t.at[0]);
    assert.equal(t.values[0][0], "part");
    for (const [, at] of t.values) value(at);
  }
  for (const s of r.values) {
    if (s.at !== undefined) source(s.at[0]);
    for (const [, at] of [...(s.entries ?? []), ...(s.parts ?? []), ...(s.fields ?? [])]) value(at);
    if (s.origin !== undefined) value(s.origin);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
  assert.equal(new Set(r.values.map((s) => JSON.stringify(s))).size, r.values.length, "each snapshot is there once");
});

test("a thing names its values, each as a snapshot", () => {
  const r = pinned();
  // The call `f(3)`: the function called, and what it was handed.
  const call = r.things[2];
  assert.deepEqual(call.values.map(([role]) => role), ["part", "function", "argument 0"]);
  const [part, fn, given] = call.values.map(([, at]) => r.values[at]);
  assert.equal(part.kind, "expression");
  assert.equal(part.short, "f(3)");
  assert.deepEqual(part.parts?.map(([role, at]) => `${role}: ${r.values[at].short}`), ["function: f", "argument 0: 3"]);
  assert.equal(fn.kind, "composed-function");
  assert.equal(fn.short, "f");
  assert.equal(where(r, fn.at), "2:1");
  assert.equal(given.short, "3");
  // The first branch: which side was taken is told as a detail, and the condition is below the part.
  const branch = r.things[3];
  assert.deepEqual(branch.detail, { taken: "else" });
  assert.equal(r.values[branch.values[0][1]].parts?.length, 4);
  // An effect says which part of which capability was performed.
  assert.deepEqual(r.things[14].detail, { capability: "output", operation: "write" });
});

test("a call is tied to its result, and each entry to the call it was told within", () => {
  const r = pinned();
  // `f(3)` is told at 2 and its result at 13, with the value it gave.
  assert.equal(r.things[2].gave, 13);
  assert.equal(r.things[13].ends, 2);
  assert.deepEqual(r.things[13].values.map(([role, at]) => `${role}: ${r.values[at].short}`), ["part: f(3)", "function: f", "value: 0"]);
  // Every call has a result and every result a call, innermost first.
  const calls = r.things.flatMap((t, i) => (t.kind === "call" ? [i] : []));
  assert.deepEqual(calls.map((i) => r.things[i].gave), [17, 13, 12, 11, 10, 28, 24]);
  for (const i of calls) assert.equal(r.things[r.things[i].gave as number].ends, i);
  // The depth is the calls open; a call and its result have the same.
  assert.equal(r.things.map((t) => t.depth).join(" "), "0 1 1 2 2 3 3 4 4 5 4 3 2 1 1 1 1 0 0 0 0 1 1 2 1 1 1 1 0 0 0");
  for (const i of calls) assert.equal(r.things[r.things[i].gave as number].depth, r.things[i].depth);
  // Each entry is told within the innermost call open, and a top entry within none.
  assert.equal(r.things[9].within, 8);
  assert.equal(r.things[8].within, 6);
  assert.equal(r.things[13].within, 0);
  assert.equal(r.things[18].within, undefined);
  // The steps are on every entry and never fall.
  assert.ok(r.things.every((t, i) => i === 0 || t.steps >= r.things[i - 1].steps));
  assert.equal(r.things[2].steps, 13);
});

test("a binding evaluated is told with its name and value, within the call that read it", () => {
  const r = pinned();
  // `b = a + 1` in the body of `g`, read by `b * 2` during the call `g(4)`.
  const b = r.things[23];
  assert.equal(b.kind, "bound");
  assert.equal(b.text, "b = 5");
  assert.deepEqual(b.detail, { name: "b" });
  assert.equal(b.within, 22);
  assert.equal(r.things[22].text, "g(4)");
  assert.equal(r.things[24].text, "g(4) = 10", "a result's line is its call's and what it gave");
  assert.equal(r.values[b.values.find(([role]) => role === "value")![1]].short, "5");
  // The kernel tells no place for it yet. It is taken for the program's own, as the call it was told within is.
  assert.equal(b.at, undefined);
  assert.ok(isOwn(r, b));
  // The calls open at it, innermost first, each with its bindings.
  assert.deepEqual(frames(r, 23), [{ call: 22, bindings: [23] }, { call: 20, bindings: [] }]);
  // A call's own entry and its result count the call as open.
  assert.deepEqual(frames(r, 22), frames(r, 23));
  assert.deepEqual(frames(r, 24), frames(r, 23));
  // Deep in the recursion of `f`, four calls of `f` are open inside the statement's.
  assert.deepEqual(frames(r, 9).map((f) => f.call), [8, 6, 4, 2, 0]);
  assert.deepEqual(frames(r, 18), [], "at the top no call is open");
  // `f` and `g` carry the place of their functions, written in no call's body: they are bindings of the top,
  // though each was told within the statement that first read it.
  assert.deepEqual(topBindings(r), [1, 21]);
  assert.deepEqual([r.things[1].text, r.things[1].within, r.things[21].text, r.things[21].within], ["f = f", 0, "g = g", 20]);
});

test("a binding with a place belongs to the call whose body it is written in, wherever it is first read", () => {
  // Hand-made, as the kernel does not tell a block binding's place yet. Text: line 1 `g(a) =>`, line 2 `  b = a + 1`,
  // line 3 `  h(b)`, line 4 `h(x) => x`, line 5 `top = 7`, line 6 `g(top)`.
  const text = "g(a) =>\n  b = a + 1\n  h(b)\nh(x) => x\ntop = 7\ng(top)\n";
  const at = (from: string, to = from): readonly [0, number, number, number, number, number, number] => {
    const [a, z] = [text.indexOf(from), text.indexOf(to) + to.length];
    const point = (i: number): [number, number] => [text.slice(0, i).split("\n").length, i - text.lastIndexOf("\n", i - 1)];
    return [0, a, ...point(a), z, ...point(z)];
  };
  const fn = (name: string, span: ReturnType<typeof at>) => ({ kind: "composed-function", short: name, at: span });
  const r: Recording = {
    version: RECORDING_VERSION,
    program: 0,
    sources: [{ name: "made.alg", text }],
    values: [fn("g", at("g(a) =>", "h(b)")), fn("h", at("h(x) => x")), { kind: "bits", short: "7" }],
    things: [
      { kind: "call", at: at("g(top)"), ahead: false, steps: 1, depth: 0, gave: 5, text: "call of g: g(top)", values: [["part", 2], ["function", 0]] },
      { kind: "call", at: at("h(b)"), ahead: false, steps: 2, depth: 1, within: 0, gave: 4, text: "call of h: h(b)", values: [["part", 2], ["function", 1]] },
      // `b` and `top` are first read inside the call of `h`, where `x` is evaluated.
      { kind: "bound", at: at("a + 1"), ahead: false, steps: 3, depth: 2, within: 1, text: "bound b = 8", detail: { name: "b" }, values: [["part", 2], ["value", 2]] },
      { kind: "bound", at: at("7"), ahead: false, steps: 4, depth: 2, within: 1, text: "bound top = 7", detail: { name: "top" }, values: [["part", 2], ["value", 2]] },
      { kind: "result", at: at("h(b)"), ahead: false, steps: 5, depth: 1, within: 0, ends: 1, text: "result of h: 8", values: [["part", 2], ["function", 1], ["value", 2]] },
      { kind: "result", at: at("g(top)"), ahead: false, steps: 6, depth: 0, ends: 0, text: "result of g: 8", values: [["part", 2], ["function", 0], ["value", 2]] },
    ],
    ended: { printed: [], findings: [], steps: 6 },
  };
  // `b` is written in the body of `g`: it is the binding of the call of `g`, and not of the call of `h` that read it.
  assert.deepEqual(frames(r, 2), [{ call: 1, bindings: [] }, { call: 0, bindings: [2] }]);
  // `top` is written in no call's body.
  assert.deepEqual(topBindings(r), [3]);
});

test("a line is set in by the calls shown around it", () => {
  const r = pinned();
  const all = new Set(shown(r, { own: false }));
  assert.equal(indent(r, (e) => all.has(e), 9), 5, "five calls are open around the innermost branch of `f`");
  assert.equal(indent(r, (e) => all.has(e), 13), 1, "a result stands under its call's caller, as its call does");
  assert.equal(indent(r, (e) => all.has(e), 2), 1);
  // With the first statement's call hidden, what is inside it stands one further out.
  assert.equal(indent(r, (e) => all.has(e) && e !== 0, 9), 4);
  assert.equal(indent(r, () => false, 9), 0);
});

test("a program prints the same, in the same steps, with the recorder and without", () => {
  const read = (f: string): string | undefined => (f === FILE ? TEXT : undefined);
  const plain = () => runFile(FILE, read);
  plain(); // the first run of a text in a process also reads what later runs find kept
  const without = plain();
  const rec = recorder(read, FILE);
  const withIt = runFile(FILE, read, {}, undefined, [], undefined, rec.observer);
  const again = plain();
  assert.deepEqual(withIt.lines, without.lines);
  assert.equal(withIt.steps, without.steps);
  assert.equal(again.steps, without.steps);
  assert.equal(rec.finish({ printed: withIt.lines, findings: [], steps: withIt.steps }).things.length, TOLD.length);
});

test("a part is cut from the text by its line and column, where a character outside ASCII comes before it", () => {
  // The reader counts a place's index in other units than this host's characters: after `…` the two differ.
  const text = ["capability output", "// one … two … three", "h(n) => if n == 0 then 1 else h(n - 1)", "output.write(int.text(h(1)))", ""].join("\n");
  const r = recorded(FILE, text, { notation: "allegretto" });
  assert.deepEqual(r.ended.printed, ["1"]);
  const calls = r.things.filter((t) => t.kind === "call").map((t) => t.text);
  assert.deepEqual(calls, ["output.write(int.text(h(1)))", "h(1)", "h(n - 1)"]);
  // A line of a call, a branch or an effect ends with its part as written.
  for (const t of r.things) if (t.at !== undefined && ["call", "branch", "effect"].includes(t.kind)) assert.ok(t.text.endsWith(text.slice(t.at[1], t.at[4]).replace(/\s+/g, " ")), t.text);
});

test("the recorder keeps no more things than its limit, and says how many were told", () => {
  const r = recorded(FILE, TEXT, { notation: "allegretto", limit: 5 });
  assert.equal(r.things.length, 5);
  assert.equal(r.told, TOLD.length);
  assert.deepEqual(r.things.map((_, i) => line(r, i)), TOLD.slice(0, 5));
});

test("a value is read no deeper than asked, and says where the recorder stopped", () => {
  const r = recorded(FILE, TEXT, { notation: "allegretto", depth: 0 });
  const part = r.values[r.things[2].values[0][1]];
  assert.equal(part.short, "f(3)");
  assert.equal(part.parts, undefined);
  assert.equal(part.cut, true);
});

test("a text of the standard language is recorded in its usual configuration", () => {
  // The file is not named standard.alg: the configuration's `import standard` would find it.
  const r = recorded("pinned/typed.alg", "twice(n: Int): Int => n * 2\nprint(twice(21))\n");
  assert.deepEqual(r.ended.printed, ["42"]);
  const s = summary(r);
  assert.ok(s.own > 0 && s.own < s.things, "some things are about the program's own text, and most are about the modules'");
  assert.ok(r.sources.length > 1, "the modules' texts are in the recording");
  // A claim's line says what is claimed. An annotation's claim is made by the reader with the place of the
  // whole function: the line says the claim, and not the function's text.
  const claims = r.things.filter((t) => t.kind === "claim");
  assert.ok(claims.some((t) => /^(decided|waiting): standard\.conforms\(.*, Int\)$/.test(t.text)), claims.map((t) => t.text).join(" | "));
  assert.ok(!claims.some((t) => t.text.includes("twice(n: Int)")), "no claim is said as the function it was written in");
  const claim = r.values[claims.find((t) => t.text.includes("standard.conforms"))!.values[0][1]];
  assert.match(claim.short, /^standard\.claim_that\(standard\.conforms\(/);
  assert.equal(r.values[claim.parts![0][1]].short, "standard.claim_that");
  // A typed value carries its type as a metadata field, and the snapshot shows it.
  assert.ok(r.values.some((v) => v.fields?.some(([name]) => name === "type")), "a snapshot holds a metadata field");
});

test("the fine scale: a step is one thing shown, forward or back", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  const own = shown(r, { own: true });
  assert.equal(all.length, 31);
  assert.deepEqual(own, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18, 19, 20, 21, 22, 23, 24, 25, 28, 29, 30]);
  assert.ok(own.every((i) => isOwn(r, r.things[i])));
  // Forward and back, one at a time; the ends hold.
  assert.equal(step(all, undefined, 1), 0);
  assert.equal(step(all, undefined, -1), 30);
  assert.equal(step(all, 0, 1), 1);
  assert.equal(step(all, 1, -1), 0);
  assert.equal(step(all, 0, -1), 0);
  assert.equal(step(all, 30, 1), 30);
  // Under a filter a step passes what is hidden: from 14 the next own thing is 17.
  assert.equal(step(own, 14, 1), 17);
  assert.equal(step(own, 17, -1), 14);
  // From a thing the filter hides, a step goes on from where it stood.
  assert.equal(step(own, 15, 1), 17);
  assert.equal(step(own, 15, -1), 14);
  assert.equal(step([], 3, 1), undefined);
  // Every thing told is reached by steps of the fine scale with no filter.
  const reached: number[] = [];
  for (let at = step(all, undefined, 1); at !== undefined && at !== reached[reached.length - 1]; at = step(all, at, 1)) reached.push(at);
  assert.deepEqual(reached, all);
});

/** A recording made by hand: each entry a line of the program's text, a depth, and the steps where it tells them. */
const made = (entries: readonly (readonly [line: number, depth: number, steps?: number, kind?: string, ahead?: boolean])[]): Recording => ({
  version: RECORDING_VERSION,
  program: 0,
  sources: [{ name: "made.alg", text: "a\nb\nc\nd\n" }],
  things: entries.map(([l, depth, steps, kind, ahead], i) => ({ kind: kind ?? "call", at: [0, 0, l, 1, 1, l, 2] as const, ahead: ahead ?? false, depth, text: `entry ${i} of ${kind ?? "call"}`, values: [], steps: steps ?? i * 10 })),
  values: [],
  ended: { printed: [], findings: [], steps: 0 },
});

test("the coarse scale, by line: a step goes to the next entry on another line, and back to the start of the line before", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  // The pinned program's entries by line. An entry with no place is a line of its own.
  assert.deepEqual(all.map((i) => lineOf(r.things[i])?.split(":")[1] ?? "-").join(" "), "6 2 6 2 2 2 2 2 2 2 2 2 2 6 6 - - 6 6 6 7 3 7 - 7 7 - - 7 7 7");
  assert.equal(stepLine(r, all, 3, 1), 13, "past the ten entries on line 2, to the result of `f(3)` on line 6");
  assert.equal(stepLine(r, all, 13, 1), 15, "an entry with no place is a line of its own");
  assert.equal(stepLine(r, all, 13, -1), 3, "back to the start of the run on line 2");
  assert.equal(stepLine(r, all, 0, -1), 0, "the start holds");
  assert.equal(stepLine(r, all, 30, 1), 30, "the end holds");
  // Under the filter of the program's own text a step by line passes the entries of the modules.
  const own = shown(r, { own: true });
  assert.equal(stepLine(r, own, 14, 1), 20, "from line 6 to line 7: entries 15 and 16 are hidden, 17 to 19 are on line 6");
  // Steps by line reach every line's first entry.
  const forward: number[] = [0];
  while (stepLine(r, all, forward[forward.length - 1], 1) !== forward[forward.length - 1]) forward.push(stepLine(r, all, forward[forward.length - 1], 1) as number);
  assert.deepEqual(forward, [0, 1, 2, 3, 13, 15, 17, 20, 21, 22, 23, 24, 26, 28, 30]);
});

test("the coarse scale, by depth: over passes what was opened from here, out leaves it", () => {
  //                 0       1       2       3       4       5       6       7
  const r = made([[1, 0], [1, 1], [2, 2], [2, 2], [3, 1], [3, 0], [4, 1], [4, 0]]);
  const all = shown(r, { own: false });
  assert.equal(stepOver(r, all, 0, 1), 5, "over from depth 0: the next entry at depth 0");
  assert.equal(stepOver(r, all, 1, 1), 4, "over from depth 1 passes the two at depth 2");
  assert.equal(stepOver(r, all, 2, 1), 3, "over at the deepest is the next entry");
  assert.equal(stepOver(r, all, 4, -1), 1, "back over the two at depth 2");
  assert.equal(stepOut(r, all, 3, 1), 4, "out of depth 2: the next entry at depth 1");
  assert.equal(stepOut(r, all, 3, -1), 1, "out and back: the entry that opened it");
  assert.equal(stepOut(r, all, 4, 1), 5);
  assert.equal(stepOut(r, all, 0, 1), 7, "at depth 0 there is nothing to leave: the step runs to the end");
  assert.equal(stepOut(r, all, 5, -1), 0, "and back to the start");
  assert.equal(stepOver(r, all, undefined, 1), 0);
  // In the pinned program the depth is the calls open: over a call the step lands on its result, and out of
  // a call's body it lands on the call's result.
  const p = pinned();
  const list = shown(p, { own: false });
  for (const i of list) if (p.things[i].kind === "call") assert.equal(stepOver(p, list, i, 1), p.things[i].gave);
  assert.equal(stepOver(p, list, 2, 1), 13, "over `f(3)`: its result, past the whole recursion");
  assert.equal(stepOver(p, list, 13, -1), 2, "and back over it");
  assert.equal(stepOut(p, list, 9, 1), 10, "out of the innermost body of `f`: the result of its call");
  assert.equal(stepOut(p, list, 9, -1), 8, "out and back: the call that opened it");
  assert.equal(stepOut(p, list, 23, 1), 24, "out of the body of `g`, from its binding: the result of `g(4)`");
});

test("a run goes to the next entry on a marked line, forward or back, and to the end where there is none", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  const line2 = new Set([lineOf(r.things[3]) as string]);
  assert.equal(runTo(r, all, 0, line2, 1), 1, "the binding of `f` is told on line 2, where `f` is written");
  assert.equal(runTo(r, all, 3, line2, 1), 4, "each entry on the line is a stop");
  assert.equal(runTo(r, all, 12, line2, 1), 30, "no further entry on it: the run goes to the end");
  assert.equal(runTo(r, all, 30, line2, -1), 12);
  assert.equal(runTo(r, all, 1, line2, -1), 0, "none before: the run goes to the start");
  assert.equal(runTo(r, all, undefined, line2, 1), 1);
  assert.equal(runTo(r, all, 5, new Set(), 1), 30, "with no line marked a run goes to the end");
  // Calls only: the run stops at the calls on the line.
  const calls = shown(r, { own: false, hidden: ["branch", "claim", "effect", "result", "bound"] });
  assert.deepEqual(calls, [0, 2, 4, 6, 8, 20, 22]);
  assert.equal(runTo(r, calls, 0, line2, 1), 4);
});

test("the filters hide by kind, by what was evaluated ahead and by a word, and a step passes what is hidden", () => {
  const r = made([[1, 0, undefined, "call"], [1, 0, undefined, "branch", true], [2, 0, undefined, "claim"], [2, 0, undefined, "call", true], [3, 0, undefined, "branch"]]);
  assert.deepEqual(shown(r, { own: false }), [0, 1, 2, 3, 4]);
  assert.deepEqual(shown(r, { own: false, hidden: ["branch"] }), [0, 2, 3]);
  assert.deepEqual(shown(r, { own: false, done: true }), [0, 2, 4]);
  assert.deepEqual(shown(r, { own: false, find: "OF CALL" }), [0, 3], "a word is found whatever the case of its letters");
  assert.deepEqual(shown(r, { own: false, find: "  " }), [0, 1, 2, 3, 4], "an empty word hides nothing");
  assert.deepEqual(shown(r, { own: false, hidden: ["call"], done: true, find: "entry" }), [2, 4]);
  assert.deepEqual(shown(r, { own: true, hidden: [], done: false, find: "" }), [0, 1, 2, 3, 4]);
  const few = shown(r, { own: false, hidden: ["branch"] });
  assert.equal(step(few, 0, 1), 2);
  assert.equal(stepLine(r, few, 0, 1), 2);
  // In the pinned program a function's name finds its calls.
  const p = pinned();
  assert.deepEqual(shown(p, { own: false, find: "g(4)" }), [20, 22, 24, 25, 28, 29, 30], "every entry whose line holds the call of `g`");
  assert.deepEqual(shown(p, { own: false, find: "g(4)", hidden: ["branch", "claim", "effect", "result", "bound"] }), [20, 22]);
});

test("a step says how many entries it passed and the steps spent between", () => {
  const r = made([[1, 0, 0], [1, 0, 100], [2, 0, 100], [2, 0, 250], [3, 0, 250], [3, 0, 400]]);
  assert.deepEqual(between(r, 1, 3), { entries: 1, steps: 150 });
  assert.deepEqual(between(r, 3, 1), { entries: 1, steps: 150 }, "the same back as forward");
  assert.deepEqual(between(r, 1, 5), { entries: 3, steps: 300 });
  assert.deepEqual(between(r, 1, 2), { entries: 0, steps: 0 });
  assert.deepEqual(between(r, 3, 3), { entries: 0, steps: 0 });
  // In the pinned program: over `f(3)`, from its call to its result.
  assert.deepEqual(between(pinned(), 2, 13), { entries: 10, steps: 18 });
});

test("the program's view shows what the program's author wrote and would name", () => {
  const r = pinned();
  const view = shown(r, { own: false, program: true });
  assert.deepEqual(view.map((i) => `${r.things[i].kind} | ${r.things[i].text}`), [
    "call | f(3)",
    "branch | else: if n == 0 then 0 else f(n - 1)",
    "call | f(n - 1)",
    "branch | else: if n == 0 then 0 else f(n - 1)",
    "call | f(n - 1)",
    "branch | else: if n == 0 then 0 else f(n - 1)",
    "call | f(n - 1)",
    "branch | then: if n == 0 then 0 else f(n - 1)",
    "result | f(n - 1) = 0",
    "result | f(n - 1) = 0",
    "result | f(n - 1) = 0",
    "result | f(3) = 0",
    "effect | output.write: output.write(int.text(f(3)))",
    "call | g(4)",
    "bound | b = 5",
    "result | g(4) = 10",
    "effect | output.write: output.write(int.text(g(4)))",
  ]);
  // What it hides, each by its rule.
  const hidden = (i: number): boolean => !isProgram(r, r.things[i]);
  assert.ok(hidden(0), "the call of the function a dropped statement's claim is made with: no function of the program's");
  assert.ok(hidden(1), "the binding of `f`: a function is taken as constructed");
  assert.ok(hidden(18) && r.things[18].made === true, "the branch a reader made around a statement");
  assert.ok(hidden(19), "a claim decided");
  assert.ok(hidden(15), "a branch of Allegretto's own functions");
  // A claim that is not decided is shown, wherever it was written.
  assert.ok(isProgram(r, { ...r.things[19], detail: { outcome: "refuted" } }));
  assert.ok(isProgram(r, { ...r.things[19], detail: { outcome: "waiting" } }));
  // The view is one more filter: a step passes what it hides, and unticking it shows everything again.
  assert.equal(step(view, 14, 1), 22);
  assert.equal(shown(r, { own: false, program: false }).length, 31);
});

test("the program's view of a typed program is the program, and not the standard language at work", () => {
  const r = recorded("pinned/typed.alg", "area(w: Int, h: Int): Int =>\n  doubled = w * 2\n  doubled * h\nfact(n: Int): Int => if n == 0 then 1 else n * fact(n - 1)\nprint(area(3, 4))\nprint(fact(2))\n");
  assert.deepEqual(r.ended.printed, ["24", "2"]);
  const view = shown(r, { own: false, program: true });
  assert.ok(r.things.length > 500, "the whole trace is the standard language's modules, mostly");
  // The calls of the program's functions and their results, worded by the values handed; the branches the
  // program wrote; the two effects. The standard language's own calls around them are not there.
  assert.deepEqual(view.map((i) => `${r.things[i].kind} | ${r.things[i].text}`).filter((l) => !l.startsWith("effect")), [
    "call | area(3, 4)",
    "result | area(3, 4) = 24",
    "call | fact(2)",
    "branch | else: if n == 0 then 1 else n * fact(n - 1)",
    "call | fact(1)",
    "branch | else: if n == 0 then 1 else n * fact(n - 1)",
    "call | fact(0)",
    "branch | then: if n == 0 then 1 else n * fact(n - 1)",
    "result | fact(0) = 1",
    "result | fact(1) = 1",
    "result | fact(2) = 2",
  ]);
  assert.equal(view.filter((i) => r.things[i].kind === "effect").length, 2);
  // The call of `area` carries no place of its own: it is shown at the place of the call around it.
  const call = view[0];
  assert.equal(r.things[call].at, undefined);
  const at = shownAt(r, call);
  assert.equal(at.borrowed, true);
  assert.equal(where(r, at.at), "5:7", "where `area(3, 4)` is written, in `print(area(3, 4))`");
  // A binding of a block is not in the view yet: the kernel tells it with no place, within a call of a module.
  const doubled = r.things.find((t) => t.kind === "bound" && t.detail?.name === "doubled");
  assert.ok(doubled !== undefined && doubled.at === undefined && !isProgram(r, doubled));
});

test("the instance tree of a pinned specialization is the pinned tree", () => {
  // `count` calls itself with nothing known: one instance, and the call inside its body goes back to it.
  const text = ["capability output", "count(n, acc) => if n == 0 then acc else count(n - 1, acc + 1)", "main(a, b) => count(b, a) + count(2, a)", "made = specialize(main, 1000)", "output.write(int.text(made(1, 3)))", ""].join("\n");
  const r = recorded("pinned/specialized.alg", text, { notation: "allegretto" });
  assert.deepEqual(r.ended.printed, ["7"]);
  const told = (i: number): string => r.things[i].text;
  const all = specializations(r);
  assert.equal(all.length, 1);
  const [s] = all;
  assert.deepEqual([s.of, s.own, s.outcome, s.instances.length, s.top, s.sent], ["main", true, "made", 1, [0], []]);
  assert.match(told(s.begun), /^specializing main/);
  assert.match(told(s.ended!), /^ended, made/);
  const [n] = s.instances;
  assert.deepEqual([n.number, n.of, n.knows, n.parent, n.children, n.again], [1, "count", 0, undefined, [], []]);
  assert.match(told(n.entry), /^instance 1 of count, knowing nothing/);
  assert.match(told(n.done!), /^instance 1 done/);
  assert.match(told(n.madeFor!), /made for this call/);
  assert.ok(n.madeFor! > n.done!, "the call an instance was made for is sent once its body is done");
  // The call of `count` inside the instance's own body is sent to the instance open.
  assert.deepEqual(n.sent.map((x) => [x.to, x.how, x.answered]), [[1, "open", false]]);
  assert.ok(n.sent[0].entry > n.entry && n.sent[0].entry < n.done!);
  // What is open: nothing before the specialization, the function's own body, then the instance's.
  assert.equal(openAt(r, s.begun - 1), undefined);
  assert.deepEqual(openAt(r, s.begun), { specialization: 0 });
  assert.deepEqual(openAt(r, n.entry), { specialization: 0, instance: 0 });
  assert.deepEqual(openAt(r, n.done!), { specialization: 0, instance: 0 });
  assert.deepEqual(openAt(r, n.madeFor!), { specialization: 0 });
  assert.equal(openAt(r, s.ended! + 1), undefined);
  // The facts of the open body: the second side of the branch replaces the first, and the outer body's are not the instance's.
  const outer = factsAt(r, n.entry - 1);
  assert.deepEqual(outer.map(told), ["learnt 1 fact: n == 0 is false"]);
  assert.ok(outer[0] < n.entry);
  assert.deepEqual(factsAt(r, n.entry), [], "a body that has just opened has learnt nothing");
  const inner = factsAt(r, n.sent[0].entry);
  assert.deepEqual(inner.map(told), ["learnt 1 fact: n == 0 is false"]);
  assert.ok(inner[0] > n.entry);
  assert.deepEqual(factsAt(r, 0), []);
  // Under the program's view the tree holds the specializations of the program's own functions: here, this one.
  assert.equal(specializations(r, true).length, 1);
  // Before and after. The instance's body as left calls the instance itself where `count` called itself;
  // the function made has the call with a known count evaluated away.
  const instance = bodyOf(r, s, n);
  assert.equal(instance.written?.text, "count(n, acc) => if n == 0 then acc else count(n - 1, acc + 1)");
  assert.equal(instance.left, ["if(", "  same(n, 0),", "  acc,", "  kernel.specialized.1(int.sub(n, 1), int.add(acc, 1))", ")"].join("\n"));
  const whole = bodyOf(r, s);
  assert.equal(whole.written?.text, "main(a, b) => count(b, a) + count(2, a)");
  assert.equal(
    whole.left,
    ["(a, b) =>", "  block(", "    a structure of 1,", "    int.add(", "      if(", "        same(b, 0),", "        a,", "        kernel.specialized.1(int.sub(b, 1), int.add(a, 1))", "      ),", "      int.add(int.add(a, 1), 1)", "    )", "  )"].join("\n"),
  );
});

test("the facts in force are those learnt and not yet lapsed, in the body open", () => {
  // A specialization as the kernel tells it once it says when facts lapse: a branch in the function's body,
  // an instance made on its second side, a branch inside the instance, then a claim.
  const told: readonly (readonly [what: string, extra?: Record<string, number | boolean>])[] = [
    ["begun"], // 0
    ["learnt"], // 1: a is true
    ["lapsed"], // 2
    ["learnt"], // 3: a is false
    ["instance", { instance: 1 }], // 4
    ["learnt"], // 5: b is true
    ["learnt"], // 6: c is true, inside the first
    ["lapsed"], // 7: c
    ["lapsed"], // 8: b
    ["done", { instance: 1 }], // 9
    ["met"], // 10
    ["lapsed"], // 11: a is false
    ["ended", { spent: 1 }], // 12
  ];
  const r: Recording = {
    version: RECORDING_VERSION,
    program: 0,
    sources: [{ name: "made.alg", text: "a\n" }],
    things: told.map(([what, extra], i) => ({ kind: "specializing", ahead: false, depth: 0, steps: i, text: `${what} ${i}`, detail: { what, ...extra }, values: [] })),
    values: [],
    ended: { printed: [], findings: [], steps: 0 },
  };
  assert.equal(tellsLapsed(r), true);
  assert.deepEqual(factsAt(r, 1), [1]);
  assert.deepEqual(factsAt(r, 2), [], "at a lapsed entry its fact is out of force");
  assert.deepEqual(factsAt(r, 3), [3]);
  assert.deepEqual(factsAt(r, 4), [], "an instance's body begins with what the instance knows, and none of what was in force around the call");
  assert.deepEqual(factsAt(r, 6), [5, 6]);
  assert.deepEqual(factsAt(r, 7), [5]);
  assert.deepEqual(factsAt(r, 9), []);
  assert.deepEqual(factsAt(r, 10), [3], "back in the function's body, what the instance learnt is not counted");
  assert.deepEqual(factsAt(r, 11), []);
  // A recording made before the kernel told it: the facts learnt, the later of one condition replacing the earlier.
  const before: Recording = { ...r, things: r.things.filter((t) => t.detail?.what !== "lapsed") };
  assert.equal(tellsLapsed(before), false);
  assert.deepEqual(factsAt(before, 2), [1, 2], "nothing says the first fact is out of force");
});

test("the specialization view of a typed program leaves out the language's own specializations", () => {
  const r = recorded("pinned/typed.alg", "twice(n: Int): Int => n * 2\nprint(twice(21))\n");
  for (const s of specializations(r)) assert.equal(s.ended !== undefined, true, "every specialization begun has ended");
  assert.deepEqual(specializations(r, true).filter((s) => !s.own), []);
});

test("a live session run to its end tells what a plain run tells, in the same steps", () => {
  const plain = pinned();
  const s = live(FILE, TEXT, { notation: "allegretto" });
  assert.equal(s.standing(), "ready");
  assert.equal(s.recording().things.length, 0, "nothing is run before the first step");
  // One entry at a time: each step stops the run, and the next goes on from there.
  let pauses = 0;
  while (s.standing() !== "ended") {
    const before = s.recording().things.length;
    const at = s.go(() => true);
    if (s.standing() === "paused") {
      pauses++;
      assert.equal(at, before, "the step stops at the first entry told");
      assert.equal(s.paused()?.entry, at);
      assert.equal(s.recording().things.length, before + 1 + (s.paused()?.toldSince ?? 0), "the kernel says how many entries it told before it stopped");
    }
  }
  assert.ok(pauses > 3, "the run was stopped on the way, more than once");
  const r = s.recording();
  assert.deepEqual(r.ended.printed, plain.ended.printed);
  assert.deepEqual(r.things.map((t) => `${t.steps} ${t.depth} ${t.text}`), plain.things.map((t) => `${t.steps} ${t.depth} ${t.text}`));
  assert.equal(s.paused(), undefined);
  assert.equal(s.go(() => true), undefined, "a run that has ended goes no further");
});

test("a live session paused at a marked line shows the calls open and what each can read", () => {
  const s = live(FILE, TEXT, { notation: "allegretto" });
  const marks = new Set(["0:2"]);
  const said = (i: number): string => s.recording().values[i].short;
  // Line 2 is `f`. The first entry on it is the binding of `f`, read for the call `f(3)`.
  let at = s.go(stopsOf(s.recording(), "mark", undefined, marks));
  assert.equal(s.recording().things[at!].text, "f = f");
  // The next is the branch inside `f(3)`. The kernel stops one entry later, in the call `f(n - 1)`.
  at = s.go(stopsOf(s.recording(), "mark", at, marks));
  assert.equal(s.recording().things[at!].text, "else: if n == 0 then 0 else f(n - 1)");
  const p = s.paused()!;
  assert.equal(p.entry, at);
  assert.equal(p.toldSince, 1);
  assert.equal(p.part, "f(n - 1)");
  assert.deepEqual(p.calls.map((c) => [c.function, c.call, c.own, c.names.map(([name, v]) => `${name} = ${said(v)}`)]), [
    ["f", "f(n - 1)", true, ["n = 2"]],
    ["f", "f(3)", true, ["n = 3"]],
    // The program itself is a function with no place: the reader made it of the whole text.
    ["a function", "a function(output.write(int.text(f(3))))", false, ["x = output.write(int.text(f(3)))"]],
  ]);
  // Out of the call: the run stops at its result, and the rest runs to the end as a plain run does.
  at = s.go(stopsOf(s.recording(), "out", at, marks));
  assert.equal(s.recording().things[at!].text, "f(3) = 0");
  s.go(() => false);
  assert.equal(s.standing(), "ended");
  assert.deepEqual(s.recording().ended.printed, ["0", "10"]);
});

test("an expression asked for at a pause is evaluated in the scope of an open call, and the run then goes on as it would have", () => {
  const plain = pinned();
  const s = live(FILE, TEXT, { notation: "allegretto" });
  // Before the first step nothing is paused.
  assert.deepEqual(s.evaluated("1 + 1", 0), { findings: ["an expression is evaluated where the run is paused, and it is not paused"] });
  const marks = new Set(["0:2"]);
  let at = s.go(stopsOf(s.recording(), "mark", undefined, marks));
  at = s.go(stopsOf(s.recording(), "mark", at, marks));
  // Paused as the test above is: in `f(n - 1)` handed 2, inside `f(3)`, inside the program.
  const p = s.paused()!;
  assert.deepEqual(p.calls.map((c) => c.call), ["f(n - 1)", "f(3)", "a function(output.write(int.text(f(3))))"]);
  const things = s.recording().things.length;
  const said = (text: string, within: number): string => {
    const gave = s.evaluated(text, within);
    return gave.value !== undefined ? s.recording().values[gave.value].short : gave.refuted !== undefined ? `refuted: ${gave.refuted}` : `findings: ${(gave.findings ?? []).join("; ")}`;
  };
  // A parameter is read in the call asked for: `n` is 2 in the innermost and 3 in the one around it.
  assert.equal(said("n", 0), "2");
  assert.equal(said("n", 1), "3");
  assert.equal(said("n * 10 + 1", 0), "21");
  // A name of the scope around the call is read too: the program's own functions.
  assert.equal(said("g(n)", 0), "6");
  assert.equal(said("f(n) + g(n + 1)", 1), "10");
  // A name the call cannot read is the reader's finding, a text that is no expression is too, and no call is numbered 3.
  assert.equal(said("n + a + 1", 0), "findings: column 5: the name a is bound nowhere in the text");
  assert.match(said("n +", 0), /^findings: /);
  assert.equal(said("n", 3), "findings: no open call is numbered 3");
  assert.equal(said("  ", 0), "findings: no expression was written");
  assert.equal(said("n\n+ 1", 0), "findings: an expression asked for at a pause is written on one line");
  // The server's answer carries the values the recording gained for it, and survives being written as JSON.
  const heard = { things: 0, values: s.recording().values.length, sources: 0 };
  const answer = evaluatedFor(s, { text: "g(n) + 1", within: 0 }, heard);
  assert.deepEqual(JSON.parse(JSON.stringify(answer)), answer);
  assert.equal(answer.values[(answer.value as number) - answer.valuesFrom].short, "7");
  assert.equal(heard.values, s.recording().values.length);
  // Nothing was told for any of it, and the run goes on to what a plain run tells, step for step.
  assert.equal(s.recording().things.length, things);
  assert.deepEqual(s.paused(), p);
  assert.equal(s.go(() => false), undefined);
  const r = s.recording();
  assert.deepEqual(r.ended.printed, plain.ended.printed);
  assert.deepEqual(r.things.map((t) => `${t.steps} ${t.depth} ${t.text}`), plain.things.map((t) => `${t.steps} ${t.depth} ${t.text}`));
  assert.deepEqual(s.evaluated("1", 0), { findings: ["an expression is evaluated where the run is paused, and it is not paused"] });
});

test("an expression asked for at a pause of a typed program is read in the standard language", () => {
  const text = "area(w: Int, h: Int): Int =>\n  doubled = w * 2\n  doubled * h\nprint(area(3, 4))\n";
  /** A live run of the text, paused once on line 3, `doubled * h`, inside `area(3, 4)`; `asking` is called there. */
  const run = (asking?: (s: ReturnType<typeof live>) => void): Recording => {
    const s = live("pinned/typed.alg", text);
    assert.ok(s.go(stopsOf(s.recording(), "mark", undefined, new Set(["0:3"]))) !== undefined);
    asking?.(s);
    assert.equal(s.go(() => false), undefined);
    return s.recording();
  };
  // The first run of a text in a kernel evaluates bindings of the language that later runs find evaluated,
  // so it tells more. The run that asks is set against one that does not, both after a first.
  run();
  const plain = run();
  const asked = run((s) => {
    const calls = s.paused()!.calls;
    const within = calls.findIndex((c) => c.own && c.function === "area");
    assert.ok(within >= 0, `a call of area is open: ${calls.map((c) => c.function).join(", ")}`);
    const said = (expression: string): string => {
      const gave = s.evaluated(expression, within);
      return gave.value !== undefined ? s.recording().values[gave.value].short : gave.refuted !== undefined ? `refuted: ${gave.refuted}` : `findings: ${(gave.findings ?? []).join("; ")}`;
    };
    assert.equal(said("w"), "3");
    assert.equal(said("w * h + 1"), "13");
    assert.equal(said("area(h, w)"), "24");
    // An effect is not performed: nothing is printed for it.
    const printed = [...s.recording().ended.printed];
    said("print(w)");
    assert.deepEqual(s.recording().ended.printed, printed);
  });
  assert.deepEqual(asked.ended.printed, ["24"]);
  assert.deepEqual(asked.ended.printed, plain.ended.printed);
  assert.deepEqual(asked.things.map((t) => `${t.steps} ${t.depth} ${t.text}`), plain.things.map((t) => `${t.steps} ${t.depth} ${t.text}`));
});

test("two recordings of a text and of the text edited first differ at the entry the edit changed", () => {
  const before = pinned();
  // Line 4 is `b = a + 1`, inside `g`. Edited, `g(4)` gives 12 where it gave 10.
  const edited = TEXT.replace("b = a + 1", "b = a + 2");
  const after = recorded(FILE, edited, { notation: "allegretto" });
  assert.deepEqual(after.ended.printed, ["0", "12"]);
  const all = { own: false };
  const d = firstDifference(before, after, all)!;
  // The 23 entries before are the same in both: all of `f(3)` and its printing, and the call `g(4)`.
  assert.equal(d.same, 23);
  assert.equal(line(before, d.before!), "- bound | b = 5");
  assert.equal(line(after, d.after!), "- bound | b = 6");
  // Under a view that hides bindings the first difference is the result of the call.
  const noBound = firstDifference(before, after, { own: false, hidden: ["bound"] })!;
  assert.equal(line(before, noBound.before!), "7:23 result | g(4) = 10");
  assert.equal(line(after, noBound.after!), "7:23 result | g(4) = 12");
  // A recording does not differ from itself, nor from one whose every entry was written a line lower: places are not compared.
  assert.equal(firstDifference(before, before, all), undefined);
  const moved: Recording = { ...before, things: before.things.map((t) => (t.at === undefined ? t : { ...t, at: [t.at[0], t.at[1] + 9, t.at[2] + 1, t.at[3], t.at[4] + 9, t.at[5] + 1, t.at[6]] as const })) };
  assert.notEqual(where(moved, moved.things[0].at), where(before, before.things[0].at));
  assert.equal(firstDifference(before, moved, all), undefined);
  // One that ends sooner differs where it ends: it has no entry there, and the other has.
  const shorter = recorded(FILE, TEXT.replace("output.write(int.text(g(4)))\n", ""), { notation: "allegretto" });
  const ends = firstDifference(before, shorter, all)!;
  assert.equal(ends.after, undefined);
  assert.equal(ends.same, shorter.things.length);
  assert.equal(line(before, ends.before!), "7:1 call | output.write(int.text(g(4)))");
});

test("the server runs a text again as edited, and sets it against a run of the text as it was, made once", () => {
  const asked: (string | undefined)[] = [];
  const rerun = (text: string | undefined): Recording => {
    asked.push(text);
    return recorded(FILE, text ?? TEXT, { notation: "allegretto" });
  };
  const kept: { before?: Recording } = {};
  const edited = TEXT.replace("b = a + 1", "b = a + 2");
  const gave = comparedFor(rerun, { text: edited, view: { own: false } }, kept);
  // The text as it was is run twice, the first time so that the run kept is not the first in its kernel.
  assert.deepEqual(asked, [undefined, undefined, edited]);
  assert.deepEqual(gave.before.ended.printed, ["0", "10"]);
  assert.deepEqual(gave.after.ended.printed, ["0", "12"]);
  assert.deepEqual(gave.differs, firstDifference(pinned(), gave.after, { own: false }));
  assert.equal(gave.differs?.same, 23);
  assert.deepEqual(JSON.parse(JSON.stringify(gave)), gave);
  // Asked again, the text as it was is not run again; the same text gives no difference.
  const same = comparedFor(rerun, { text: TEXT, view: { own: false } }, kept);
  assert.deepEqual(asked, [undefined, undefined, edited, TEXT]);
  assert.equal(same.differs, undefined);
  assert.equal(same.before, gave.before);
  // A text that does not load is a recording with findings and no entries: it differs at the first entry.
  const broken = comparedFor(rerun, { text: "f(n) => n +\n", view: { own: false } }, kept);
  assert.ok(broken.after.ended.findings.length > 0);
  assert.deepEqual(broken.differs, { same: 0, before: 0 });
});

test("what the server of a live session answers rebuilds the recording, a step at a time", () => {
  const s = live(FILE, TEXT, { notation: "allegretto" });
  const heard = { things: 0, values: 0, sources: 0 };
  const start = s.recording();
  let [things, values, sources] = [[...start.things], [...start.values], [...start.sources]];
  heard.sources = sources.length;
  let from: number | undefined;
  const kinds = ["entry", "over", "line", "out", "entry"] as const;
  for (let n = 0; s.standing() !== "ended"; n++) {
    const gave = stepped(s, { kind: n > 12 ? "run" : kinds[n % kinds.length], ...(from === undefined ? {} : { from }), view: { own: true }, marks: [] }, heard);
    assert.equal(gave.thingsFrom, things.length);
    things = things.concat(gave.things);
    for (const [at, thing] of gave.changed) things[at] = thing;
    values = values.concat(gave.values);
    sources = sources.concat(gave.sources);
    if (gave.standing === "paused") assert.ok(gave.at !== undefined && gave.pause?.entry === gave.at);
    from = gave.at ?? from;
    // The answer survives being written as JSON, as it is sent.
    assert.deepEqual(JSON.parse(JSON.stringify(gave)), gave);
  }
  const r = s.recording();
  assert.equal(JSON.stringify(things), JSON.stringify(r.things), "a call that ended after it was sent is sent again");
  assert.equal(JSON.stringify(values), JSON.stringify(r.values));
  assert.equal(JSON.stringify(sources), JSON.stringify(r.sources));
  assert.equal(JSON.stringify(things.map((t) => t.text)), JSON.stringify(pinned().things.map((t) => t.text)));
});

test("a step forward stops, in a live run, where it would land in a recording of the whole run", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  for (const kind of ["entry", "line", "over", "out"] as const)
    for (const from of [0, 2, 3, 13, 20]) {
      const landed = kind === "entry" ? step(all, from, 1) : kind === "line" ? stepLine(r, all, from, 1) : kind === "over" ? stepOver(r, all, from, 1) : stepOut(r, all, from, 1);
      const hit = ahead(r, all, from, stopsOf(r, kind, from, new Set()));
      // Where no entry stops the step, a recording's step goes to the end, and a live run runs on.
      assert.equal(hit ?? all[all.length - 1], landed, `${kind} from ${from}`);
    }
  assert.equal(ahead(r, all, 3, stopsOf(r, "mark", 3, new Set(["0:7"]))), runTo(r, all, 3, new Set(["0:7"]), 1));
});

test("when the view changes the selection stays, or moves to the nearest thing shown before it", () => {
  const own = [0, 1, 2, 9, 12];
  assert.equal(kept(own, 9), 9);
  assert.equal(kept(own, 10), 9);
  assert.equal(kept(own, 11), 9);
  assert.equal(kept(own, undefined), 0);
  assert.equal(kept([], 4), undefined);
  assert.equal(position(own, 9), 3);
  assert.equal(position(own, 10), 4);
});

test("a place is said as line and column, with the source's name where it is not the program's", () => {
  const r: Recording = { version: RECORDING_VERSION, program: 0, sources: [{ name: "a/b/main.alg", text: "x\n" }, { name: "next/ext/lib/rules.alg", text: null }], things: [], values: [], ended: { printed: [], findings: [], steps: 0 } };
  assert.equal(where(r, [0, 0, 1, 1, 1, 1, 2]), "1:1");
  assert.equal(where(r, [1, 40, 3, 7, 44, 3, 11]), "rules:3:7");
  assert.equal(where(r, undefined), "");
  assert.equal(sourceName(""), "(no name)");
});

test("the text is cut where the selected part starts and ends, and each line says how many things start on it", () => {
  const r = pinned();
  // The branch on line 2: `if n == 0 then 0 else f(n - 1)`, from column 9 to the line's end.
  const lines = marked(TEXT, r.things[3].at);
  assert.deepEqual(lines[1], { before: "f(n) => ", inside: "if n == 0 then 0 else f(n - 1)", after: "" });
  assert.ok(lines.every((l, i) => i === 1 || l.inside === ""));
  // A part over several lines is marked on each.
  assert.deepEqual(marked("ab\ncd\nef", [0, 1, 1, 2, 7, 3, 2]), [{ before: "a", inside: "b", after: "" }, { before: "", inside: "cd", after: "" }, { before: "", inside: "e", after: "f" }]);
  assert.deepEqual(marked("ab", undefined), [{ before: "ab", inside: "", after: "" }]);
  assert.deepEqual([...onLines(r, r.program, shown(r, { own: false }))].sort((a, b) => a[0] - b[0]), [[2, 11], [3, 1], [6, 7], [7, 7]]);
});

test("the page is one file that holds its recording", () => {
  const r = recorded(FILE, `${TEXT}// </script><!-- a comment that would end a script element\n`, { notation: "allegretto" });
  const html = page(r);
  const data = /<script type="application\/json" id="recording">(.*?)<\/script>/s.exec(html);
  assert.ok(data !== null, "the recording is in the page");
  assert.ok(!data[1].includes("<"), "nothing in the data can end its element");
  assert.deepEqual(JSON.parse(data[1]), r);
  assert.ok(!/<script[^>]*\ssrc=|<link\s/.test(html), "the page asks for no other file");
  assert.ok(html.includes("only the program's own text"), "the page's code is in it");
});

test("a reader refuses what is no recording of its version", () => {
  assert.equal(refusal(pinned()), undefined);
  assert.match(refusal({ version: 0 }) ?? "", /version 0/);
  assert.match(refusal(null) ?? "", /not a recording/);
});
