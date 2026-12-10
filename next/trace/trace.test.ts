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
import { between, isOwn, kept, lineOf, marked, onLines, position, runTo, shown, sourceName, step, stepLine, stepOut, stepOver, summary, where } from "./page/model.js";
import { recorder } from "./record.js";
import { RECORDING_VERSION, refusal, type Recording } from "./recording.js";
import { recorded } from "./run.js";

const FILE = "pinned/main.alg";
const TEXT = ["capability output", "f(n) => if n == 0 then 0 else f(n - 1)", "g(a) =>", "  b = a + 1", "  b * 2", "output.write(int.text(f(3)))", "output.write(int.text(g(4)))", ""].join("\n");

/** Every thing told of the pinned program, in order: where its part starts, its kind, and its line of words. */
const TOLD = [
  "6:1 call | call of a function: output.write(int.text(f(3)))",
  "6:23 call | call of f: f(3)",
  "2:9 branch | branch else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | call of f: f(n - 1)",
  "2:9 branch | branch else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | call of f: f(n - 1)",
  "2:9 branch | branch else: if n == 0 then 0 else f(n - 1)",
  "2:31 call | call of f: f(n - 1)",
  "2:9 branch | branch then: if n == 0 then 0 else f(n - 1)",
  "6:1 effect | effect output.write: output.write(int.text(f(3)))",
  "- branch | branch then: if(same(kind(the unknown p0), structure), if(same(count(the…",
  "- branch | branch then: if(same(count(the unknown p0), 0), false, if(same(kind(…), …",
  "6:1 branch | branch else: output.write(int.text(f(3)))",
  "6:1 claim | claim decided: if(a function(output.write(int.text(f(3)))), false, true)",
  "7:1 call | call of a function: output.write(int.text(g(4)))",
  "7:23 call | call of g: g(4)",
  "7:1 effect | effect output.write: output.write(int.text(g(4)))",
  "- branch | branch then: if(same(kind(the unknown p0), structure), if(same(count(the…",
  "- branch | branch then: if(same(count(the unknown p0), 0), false, if(same(kind(…), …",
  "7:1 branch | branch else: output.write(int.text(g(4)))",
  "7:1 claim | claim decided: if(a function(output.write(int.text(g(4)))), false, true)",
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
  // The second thing told: the call `f(3)`, with the function called.
  const call = r.things[1];
  assert.deepEqual(call.values.map(([role]) => role), ["part", "function"]);
  const [part, fn] = call.values.map(([, at]) => r.values[at]);
  assert.equal(part.kind, "expression");
  assert.equal(part.short, "f(3)");
  assert.deepEqual(part.parts?.map(([role, at]) => `${role}: ${r.values[at].short}`), ["function: f", "argument 0: 3"]);
  assert.equal(fn.kind, "composed-function");
  assert.equal(fn.short, "f");
  assert.equal(where(r, fn.at), "2:1");
  // The first branch: which side was taken is told as a detail, and the condition is below the part.
  const branch = r.things[2];
  assert.deepEqual(branch.detail, { taken: "else" });
  assert.equal(r.values[branch.values[0][1]].parts?.length, 4);
  // An effect says which part of which capability was performed.
  assert.deepEqual(r.things[9].detail, { capability: "output", operation: "write" });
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
  assert.deepEqual(calls, ["call of a function: output.write(int.text(h(1)))", "call of h: h(1)", "call of h: h(n - 1)"]);
  // A line of a call, a branch or an effect ends with its part as written.
  for (const t of r.things) if (t.at !== undefined && t.kind !== "claim") assert.ok(t.text.endsWith(`: ${text.slice(t.at[1], t.at[4]).replace(/\s+/g, " ")}`), t.text);
});

test("the recorder keeps no more things than its limit, and says how many were told", () => {
  const r = recorded(FILE, TEXT, { notation: "allegretto", limit: 5 });
  assert.equal(r.things.length, 5);
  assert.equal(r.told, TOLD.length);
  assert.deepEqual(r.things.map((_, i) => line(r, i)), TOLD.slice(0, 5));
});

test("a value is read no deeper than asked, and says where the recorder stopped", () => {
  const r = recorded(FILE, TEXT, { notation: "allegretto", depth: 0 });
  const part = r.values[r.things[1].values[0][1]];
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
  assert.ok(claims.some((t) => /^claim (decided|waiting): standard\.conforms\(.*, Int\)$/.test(t.text)), claims.map((t) => t.text).join(" | "));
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
  assert.equal(all.length, 21);
  assert.deepEqual(own, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20]);
  assert.ok(own.every((i) => isOwn(r, r.things[i])));
  // Forward and back, one at a time; the ends hold.
  assert.equal(step(all, undefined, 1), 0);
  assert.equal(step(all, undefined, -1), 20);
  assert.equal(step(all, 0, 1), 1);
  assert.equal(step(all, 1, -1), 0);
  assert.equal(step(all, 0, -1), 0);
  assert.equal(step(all, 20, 1), 20);
  // Under a filter a step passes what is hidden: from 9 the next own thing is 12.
  assert.equal(step(own, 9, 1), 12);
  assert.equal(step(own, 12, -1), 9);
  // From a thing the filter hides, a step goes on from where it stood.
  assert.equal(step(own, 10, 1), 12);
  assert.equal(step(own, 10, -1), 9);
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
  things: entries.map(([l, depth, steps, kind, ahead], i) => ({ kind: kind ?? "call", at: [0, 0, l, 1, 1, l, 2] as const, ahead: ahead ?? false, depth, text: `entry ${i} of ${kind ?? "call"}`, values: [], ...(steps === undefined ? {} : { steps }) })),
  values: [],
  ended: { printed: [], findings: [], steps: 0 },
});

test("the coarse scale, by line: a step goes to the next entry on another line, and back to the start of the line before", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  // The pinned program's entries by line: 6 6 2 2 2 2 2 2 2 6 - - 6 6 7 7 7 - - 7 7.
  assert.deepEqual(all.map((i) => lineOf(r.things[i])?.split(":")[1] ?? "-").join(" "), "6 6 2 2 2 2 2 2 2 6 - - 6 6 7 7 7 - - 7 7");
  assert.equal(stepLine(r, all, 0, 1), 2, "from line 6 to the first entry on line 2");
  assert.equal(stepLine(r, all, 2, 1), 9, "past the seven entries on line 2");
  assert.equal(stepLine(r, all, 9, 1), 10, "an entry with no place is a line of its own");
  assert.equal(stepLine(r, all, 9, -1), 2, "back to the start of the run on line 2");
  assert.equal(stepLine(r, all, 2, -1), 0, "and to the start of the run on line 6");
  assert.equal(stepLine(r, all, 0, -1), 0, "the start holds");
  assert.equal(stepLine(r, all, 20, 1), 20, "the end holds");
  // Under the filter of the program's own text a step by line passes the entries of the modules.
  const own = shown(r, { own: true });
  assert.equal(stepLine(r, own, 9, 1), 14, "from line 6 to line 7: entries 10 and 11 are hidden, 12 and 13 are on line 6");
  // Steps by line reach every line's first entry, forward and back alike.
  const forward: number[] = [0];
  while (stepLine(r, all, forward[forward.length - 1], 1) !== forward[forward.length - 1]) forward.push(stepLine(r, all, forward[forward.length - 1], 1) as number);
  assert.deepEqual(forward, [0, 2, 9, 10, 12, 14, 17, 19, 20]);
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
  // The pinned program has no specialization: every entry is at depth 0, and over is the fine step.
  const p = pinned();
  const list = shown(p, { own: false });
  for (const i of list) assert.equal(stepOver(p, list, i, 1), step(list, i, 1));
});

test("a run goes to the next entry on a marked line, forward or back, and to the end where there is none", () => {
  const r = pinned();
  const all = shown(r, { own: false });
  const line2 = new Set([lineOf(r.things[2]) as string]);
  assert.equal(runTo(r, all, 0, line2, 1), 2);
  assert.equal(runTo(r, all, 2, line2, 1), 3, "each entry on the line is a stop");
  assert.equal(runTo(r, all, 8, line2, 1), 20, "no further entry on it: the run goes to the end");
  assert.equal(runTo(r, all, 20, line2, -1), 8);
  assert.equal(runTo(r, all, 2, line2, -1), 0, "none before: the run goes to the start");
  assert.equal(runTo(r, all, undefined, line2, 1), 2);
  assert.equal(runTo(r, all, 5, new Set(), 1), 20, "with no line marked a run goes to the end");
  // Calls only: the run stops at the calls on the line.
  const calls = shown(r, { own: false, hidden: ["branch", "claim", "effect"] });
  assert.deepEqual(calls, [0, 1, 3, 5, 7, 14, 15]);
  assert.equal(runTo(r, calls, 0, line2, 1), 3);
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
  assert.deepEqual(shown(p, { own: false, find: "call of g" }), [15]);
});

test("a step says how many entries it passed and the steps spent between", () => {
  const r = made([[1, 0], [1, 0, 100], [2, 0], [2, 0, 250], [3, 0], [3, 0, 400]]);
  assert.deepEqual(between(r, 1, 3), { entries: 1, steps: 150, exact: true });
  assert.deepEqual(between(r, 3, 1), { entries: 1, steps: 150, exact: true }, "the same back as forward");
  assert.deepEqual(between(r, 1, 5), { entries: 3, steps: 300, exact: true });
  assert.deepEqual(between(r, 2, 4), { entries: 1, steps: 150, exact: false }, "neither tells its steps: those of the nearest entries before");
  assert.deepEqual(between(r, 1, 2), { entries: 0, exact: false }, "the same entry is nearest to both: not known");
  assert.deepEqual(between(r, 0, 3), { entries: 2, exact: false }, "no entry before the first tells its steps");
  assert.deepEqual(between(r, 3, 3), { entries: 0, steps: 0, exact: true });
  // The pinned program tells no steps: only the count is known.
  assert.deepEqual(between(pinned(), 0, 9), { entries: 8, exact: false });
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
  const lines = marked(TEXT, r.things[2].at);
  assert.deepEqual(lines[1], { before: "f(n) => ", inside: "if n == 0 then 0 else f(n - 1)", after: "" });
  assert.ok(lines.every((l, i) => i === 1 || l.inside === ""));
  // A part over several lines is marked on each.
  assert.deepEqual(marked("ab\ncd\nef", [0, 1, 1, 2, 7, 3, 2]), [{ before: "a", inside: "b", after: "" }, { before: "", inside: "cd", after: "" }, { before: "", inside: "e", after: "f" }]);
  assert.deepEqual(marked("ab", undefined), [{ before: "ab", inside: "", after: "" }]);
  assert.deepEqual([...onLines(r, r.program, shown(r, { own: false }))].sort((a, b) => a[0] - b[0]), [[2, 7], [6, 5], [7, 5]]);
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
