// What the trace page works out of a recording, as functions that touch no document.
//
// The page (main.ts) draws; this file decides: which things are shown, which comes next, what a place is
// called. It is tested in Node (../trace.test.ts) and bundled into the page.
//
// Stepping has two scales (the plan's section 1). The fine scale is one trace entry: `step`. The coarse
// scale is the debugger's: `stepLine`, `stepOver`, `stepOut` and `runTo`. Every coarse step is made of fine
// ones and lands on an entry that is shown, so nothing a coarse step passes is out of reach.
//
// The specialization view (chunk T7) reads the specializer's entries as a tree of instances:
// `specializations`, `openAt`, `factsAt`.
//
// Whose: the trace observer stream (lane T). Chunks T1, T2, T6 and T7 of docs/plans/trace-observer.md.

import type { Recording, Span, Thing } from "../recording.js";

/** What of a recording the page shows. Each part left out, or empty, hides nothing. */
export interface View {
  /** Only the entries about a part of the program's own text. */
  readonly own: boolean;
  /** The program's view: only what the program's author wrote and would name (`isProgram`). */
  readonly program?: boolean;
  /** The kinds hidden. */
  readonly hidden?: readonly string[];
  /** Hide the entries of what was evaluated ahead of what is done. */
  readonly done?: boolean;
  /** Only the entries whose line of words holds this, whatever the case of its letters: a function's name, for one. */
  readonly find?: string;
}

/**
 * True of a thing about a part written in the program's own text. A binding told with no place is taken for
 * the program's own where the call it was told within is, or where it was told within none: the kernel does
 * not yet tell where a binding was written (ruled 2026-12-10, to be built by the kernel stream).
 */
export const isOwn = (r: Recording, t: Thing): boolean => {
  if (t.at !== undefined) return t.at[0] === r.program;
  // A call with no place of its own, and its result, are the program's where the function called is written in it.
  if (t.kind === "call" || t.kind === "result") {
    const fn = t.values.find(([role]) => role === "function");
    return fn !== undefined && r.values[fn[1]].at?.[0] === r.program;
  }
  if (t.kind !== "bound") return false;
  return t.within === undefined || isOwn(r, r.things[t.within]);
};

/** The kind of the value an entry names under a role, or undefined where it names none. */
const kindOf = (r: Recording, t: Thing, role: string): string | undefined => {
  const named = t.values.find(([x]) => x === role);
  return named === undefined ? undefined : r.values[named[1]].kind;
};

/**
 * True of an entry the program's view shows: what the program's author wrote and would name. The low-level
 * view shows everything the kernel told, and most of it is the language at work. The rules, as ruled on
 * 2026-12-10:
 *   a call, and its result   where the function called is written in the program. A call of a module's
 *                            function is hidden even where its part is the program's text: the standard
 *                            language's `applied`, `function_of`, `returning`, `conforms`, `literal`.
 *   a branch                 where the program wrote it, and no reader made it around a statement.
 *   a binding                of a value, written in the program. A binding of a function, of an import or
 *                            of a module is hidden: functions are taken as constructed. Until the kernel
 *                            tells a binding's place, a binding with none is the program's only where it
 *                            was told at the top or within a call the view shows.
 *   an effect                always.
 *   a claim                  where it is not decided: refuted, undecided or waiting. A refutation always.
 *   the specializer's entry  where it is about a part of the program's own text.
 */
export function isProgram(r: Recording, t: Thing): boolean {
  switch (t.kind) {
    case "call":
    case "result": {
      const fn = t.values.find(([role]) => role === "function");
      return fn !== undefined && r.values[fn[1]].at?.[0] === r.program;
    }
    case "branch":
      return t.at?.[0] === r.program && t.made !== true;
    case "bound": {
      const kind = kindOf(r, t, "value");
      if (kind === "composed-function" || kind === "primitive-function" || String(t.detail?.name ?? "").startsWith("use ")) return false;
      if (t.at !== undefined) return t.at[0] === r.program;
      return t.within === undefined || isProgram(r, r.things[t.within]);
    }
    case "effect":
    case "refutation":
      return true;
    case "claim":
      return t.detail?.outcome !== "decided";
    case "specializing":
      return t.at?.[0] === r.program;
    default:
      return false;
  }
}

/** One call open at a trace entry: where the call was told, and the bindings told within it, each a place in `Recording.things`. */
export interface Frame {
  readonly call: number;
  readonly bindings: readonly number[];
}

const boundWithin = new WeakMap<Recording, Map<number, number[]>>();
/** The bindings told within each call, and under -1 those told within none. */
function bindings(r: Recording): Map<number, number[]> {
  let found = boundWithin.get(r);
  if (found === undefined) {
    found = new Map();
    r.things.forEach((t, i) => {
      if (t.kind !== "bound") return;
      const key = owner(r, i);
      found!.set(key, [...(found!.get(key) ?? []), i]);
    });
    boundWithin.set(r, found);
  }
  return found;
}

const inside = (inner: Span | undefined, outer: Span | undefined): boolean => inner !== undefined && outer !== undefined && inner[0] === outer[0] && inner[1] >= outer[1] && inner[4] <= outer[4];

/**
 * The call a binding belongs to. A binding is told where it is first read, which may be deep inside other
 * calls. Where it carries a place, it belongs to the innermost call open around it whose function, or whose
 * part, was written around that place: the call whose body the binding is written in. One written in no
 * call's body belongs to none (-1): a binding of the program's top. A binding with no place belongs to the
 * call it was told within.
 */
function owner(r: Recording, bound: number): number {
  const b = r.things[bound];
  if (b.at === undefined) return b.within ?? -1;
  for (let call = b.within; call !== undefined; call = r.things[call].within) {
    const c = r.things[call];
    const fn = c.values.find(([role]) => role === "function");
    if (inside(b.at, c.at) || (fn !== undefined && inside(b.at, r.values[fn[1]].at))) return call;
  }
  return -1;
}

/**
 * The calls open at a trace entry, innermost first, each with its bindings. A call's own entry counts the
 * call as open, and so does its result. The bindings are every one of the call's told in the whole run: one
 * told after the entry has a place after it, and the page says so.
 */
export function frames(r: Recording, entry: number): Frame[] {
  const t = r.things[entry];
  const out: Frame[] = [];
  for (let call = t.kind === "call" ? entry : t.kind === "result" && t.ends !== undefined ? t.ends : t.within; call !== undefined; call = r.things[call].within) out.push({ call, bindings: bindings(r).get(call) ?? [] });
  return out;
}

/**
 * How far an entry's line is set in: the calls it was told within that are shown, and the specializations
 * and instance bodies open. A call that a filter hides sets nothing in, so that the program's own calls
 * stand under one another however many calls of the modules lie between them.
 */
export function indent(r: Recording, isShown: (entry: number) => boolean, entry: number): number {
  const t = r.things[entry];
  let [all, seen] = [0, 0];
  for (let call = t.within; call !== undefined; call = r.things[call].within) {
    all++;
    if (isShown(call)) seen++;
  }
  return seen + Math.max(0, t.depth - all);
}

/** The bindings told within no call: those of the program's top. */
export const topBindings = (r: Recording): readonly number[] => bindings(r).get(-1) ?? [];

/** True of an entry a view shows. */
export function isShown(r: Recording, view: View, t: Thing): boolean {
  if (view.own && !isOwn(r, t)) return false;
  if (view.program === true && !isProgram(r, t)) return false;
  if ((view.hidden ?? []).includes(t.kind)) return false;
  if (view.done === true && t.ahead) return false;
  const find = (view.find ?? "").trim().toLowerCase();
  return find === "" || t.text.toLowerCase().includes(find);
}

/** The things shown under a view, as their places in `Recording.things`, in order. */
export function shown(r: Recording, view: View): number[] {
  const out: number[] = [];
  r.things.forEach((t, i) => {
    if (isShown(r, view, t)) out.push(i);
  });
  return out;
}

/**
 * Where two recordings first differ, among the entries a view shows of each: `same` entries are the same in
 * both, and `before` and `after` are the first of each that is not, undefined where that recording has no
 * more. Two entries are the same where their kind and their words are. Their places are not compared: a
 * line added to a text moves every part below it.
 */
export interface Differs {
  readonly same: number;
  readonly before?: number;
  readonly after?: number;
}

/** The first entry at which a recording differs from one made before it, under a view; undefined where the view shows the same of both. */
export function firstDifference(before: Recording, after: Recording, view: View): Differs | undefined {
  const [was, is] = [shown(before, view), shown(after, view)];
  let same = 0;
  while (same < was.length && same < is.length && before.things[was[same]].kind === after.things[is[same]].kind && before.things[was[same]].text === after.things[is[same]].text) same++;
  if (same === was.length && same === is.length) return undefined;
  return { same, ...(same < was.length ? { before: was[same] } : {}), ...(same < is.length ? { after: is[same] } : {}) };
}

/** The steps a person takes forward: one entry, to another line, over, out, and to a marked line. */
export type StepKind = "entry" | "line" | "over" | "out" | "mark";

/**
 * What a step forward from an entry stops at, as a test of an entry told after it. It is the same test
 * `step`, `stepLine`, `stepOver`, `stepOut` and `runTo` make of a recording, so that a live session (chunk
 * T4) stops a run where a recording of the whole run would have a step land. `from` is undefined before
 * the first entry: every step then stops at the first entry shown, but a run to a mark goes to one.
 */
export function stopsOf(r: Recording, kind: StepKind, from: number | undefined, marks: ReadonlySet<string>): (t: Thing) => boolean {
  const start = from === undefined ? undefined : r.things[from];
  if (kind === "mark")
    return (t) => {
      const line = lineOf(t);
      return line !== undefined && marks.has(line);
    };
  if (start === undefined || kind === "entry") return () => true;
  const [here, depth] = [lineOf(start), start.depth];
  return kind === "line" ? (t) => lineOf(t) !== here : kind === "over" ? (t) => t.depth <= depth : (t) => t.depth < depth;
}

/** The first entry shown after `selected` that `stops` holds of, or undefined where the recording holds none: a live session then runs on. */
export function ahead(r: Recording, list: readonly number[], selected: number | undefined, stops: (t: Thing) => boolean): number | undefined {
  for (let p = selected === undefined ? 0 : position(list, selected + 1); p < list.length; p++) if (stops(r.things[list[p]])) return list[p];
  return undefined;
}

/** The line a trace entry's part starts on, as one word for its source and line; undefined where it has no place. */
export const lineOf = (t: Thing): string | undefined => (t.at === undefined ? undefined : `${t.at[0]}:${t.at[2]}`);

/**
 * The first entry shown after `selected`, or before it, that `stops` holds of. Where none does, the step
 * goes to the end it was heading for, as a debugger runs to the end of a program. With nothing selected it
 * starts from before the first entry, or after the last.
 */
function seek(r: Recording, list: readonly number[], selected: number | undefined, by: 1 | -1, stops: (t: Thing, i: number) => boolean): number | undefined {
  if (list.length === 0) return undefined;
  const at = selected === undefined ? (by === 1 ? -1 : list.length) : position(list, selected);
  const from = selected === undefined || list[at] === selected ? at + by : by === 1 ? at : at - 1;
  for (let p = from; p >= 0 && p < list.length; p += by) if (stops(r.things[list[p]], list[p])) return list[p];
  return by === 1 ? list[list.length - 1] : list[0];
}

/**
 * One step by line: the next entry shown whose part starts on another line than the selected entry's, or
 * in another source. Stepping back gives the first entry of the run of entries on the line before, so
 * that a step forward and a step back land on the same entries.
 */
export function stepLine(r: Recording, list: readonly number[], selected: number | undefined, by: 1 | -1): number | undefined {
  if (selected === undefined) return step(list, selected, by);
  const here = lineOf(r.things[selected]);
  const to = seek(r, list, selected, by, (t) => lineOf(t) !== here);
  if (by === 1 || to === undefined) return to;
  // Back: go on to the start of that line's run.
  const line = lineOf(r.things[to]);
  let p = position(list, to);
  while (p > 0 && lineOf(r.things[list[p - 1]]) === line) p--;
  return list[p];
}

/**
 * One step over: the next entry shown that is no deeper than the selected one, so that what was opened
 * from here is passed. The depth is the calls, specializations and instance bodies open: over a call the
 * step lands on its result.
 */
export function stepOver(r: Recording, list: readonly number[], selected: number | undefined, by: 1 | -1): number | undefined {
  if (selected === undefined) return step(list, selected, by);
  const depth = r.things[selected].depth;
  return seek(r, list, selected, by, (t) => t.depth <= depth);
}

/** One step out: the next entry shown that is less deep than the selected one. At depth 0 there is nothing to step out of, and the step goes to the end. */
export function stepOut(r: Recording, list: readonly number[], selected: number | undefined, by: 1 | -1): number | undefined {
  if (selected === undefined) return step(list, selected, by);
  const depth = r.things[selected].depth;
  return seek(r, list, selected, by, (t) => t.depth < depth);
}

/** Runs to a marked line: the next entry shown whose part starts on one of `marks` (each a `lineOf`). With no such entry the run goes to the end. */
export function runTo(r: Recording, list: readonly number[], selected: number | undefined, marks: ReadonlySet<string>, by: 1 | -1): number | undefined {
  return seek(r, list, selected, by, (t) => {
    const line = lineOf(t);
    return line !== undefined && marks.has(line);
  });
}

/**
 * What lies between two trace entries: how many entries the kernel told between them, shown or not, and
 * the steps the evaluation spent from one to the other.
 */
export function between(r: Recording, a: number, b: number): { readonly entries: number; readonly steps: number } {
  const [from, to] = a <= b ? [a, b] : [b, a];
  return { entries: Math.max(0, to - from - 1), steps: r.things[to].steps - r.things[from].steps };
}

/** Where in an ascending list a thing stands: the first position whose thing is not before it. */
export function position(list: readonly number[], thing: number): number {
  let [low, high] = [0, list.length];
  while (low < high) {
    const mid = (low + high) >> 1;
    if (list[mid] < thing) low = mid + 1;
    else high = mid;
  }
  return low;
}

/**
 * One step at the fine scale: the thing shown next after `selected`, or before it. `selected` need not be
 * shown itself: a filter may have just hidden it, and the step goes on from where it stood. With nothing
 * selected a step forward gives the first and a step back the last. At either end the step stays.
 */
export function step(list: readonly number[], selected: number | undefined, by: 1 | -1): number | undefined {
  if (list.length === 0) return undefined;
  if (selected === undefined) return by === 1 ? list[0] : list[list.length - 1];
  const at = position(list, selected);
  const here = list[at] === selected;
  const to = by === 1 ? (here ? at + 1 : at) : at - 1;
  return list[Math.min(list.length - 1, Math.max(0, to))];
}

/** The thing to select when the view changes: the one selected where it is still shown, else the nearest shown before it, else the first. */
export function kept(list: readonly number[], selected: number | undefined): number | undefined {
  if (list.length === 0 || selected === undefined) return list[0];
  const at = position(list, selected);
  return list[at] === selected ? selected : list[Math.max(0, at - 1)];
}

/**
 * Where an entry is shown in the text. Its own place where it has one. An entry with none borrows the place
 * of the nearest call it was told within that has one in the program's own text: a call the standard
 * language makes for `area(3, 4)` carries no place, and the call around it does. `borrowed` says so.
 */
export function shownAt(r: Recording, entry: number): { readonly at?: Span; readonly borrowed: boolean } {
  const t = r.things[entry];
  if (t.at !== undefined) return { at: t.at, borrowed: false };
  for (let call = t.within; call !== undefined; call = r.things[call].within) {
    const at = r.things[call].at;
    if (at !== undefined && at[0] === r.program) return { at, borrowed: true };
  }
  return { borrowed: false };
}

/** A source's name as the page shows it: its last two segments. */
export const sourceName = (name: string): string => (name === "" ? "(no name)" : name.split("/").slice(-2).join("/"));

/** A place in words: `line:column`, with the source's file name before it, less its ending, where it is not the program's own. */
export function where(r: Recording, at: Span | undefined): string {
  if (at === undefined) return "";
  const file = (name: string): string => (name === "" ? "(no name)" : (name.split("/").pop() ?? name).replace(/\.[^.]*$/, ""));
  return `${at[0] === r.program ? "" : `${file(r.sources[at[0]].name)}:`}${at[2]}:${at[3]}`;
}

/** How many of the things listed are about a part that starts on each line of a source. */
export function onLines(r: Recording, source: number, list: readonly number[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const i of list) {
    const at = r.things[i].at;
    if (at !== undefined && at[0] === source) out.set(at[2], (out.get(at[2]) ?? 0) + 1);
  }
  return out;
}

/**
 * A text cut where a span starts and ends, line by line: for each line its text before the span, inside it
 * and after it. A line the span does not touch has everything before.
 */
export function marked(text: string, at: Span | undefined): { before: string; inside: string; after: string }[] {
  const out: { before: string; inside: string; after: string }[] = [];
  let index = 0;
  for (const line of text.split("\n")) {
    const [from, to] = at === undefined ? [line.length, line.length] : [Math.min(line.length, Math.max(0, at[1] - index)), Math.min(line.length, Math.max(0, at[4] - index))];
    out.push({ before: line.slice(0, from), inside: line.slice(from, to), after: line.slice(to) });
    index += line.length + 1;
  }
  return out;
}

/** The counts a page says at its top. */
export function summary(r: Recording): { things: number; own: number; told: number; byKind: Record<string, number> } {
  const byKind: Record<string, number> = {};
  let own = 0;
  for (const t of r.things) {
    byKind[t.kind] = (byKind[t.kind] ?? 0) + 1;
    if (isOwn(r, t)) own++;
  }
  return { things: r.things.length, own, told: r.told ?? r.things.length, byKind };
}

// ---- The specialization view (chunk T7) -----------------------------------------------------------------

/** A call met in an open body and sent to an instance made before, or to the one whose body is open. */
export interface Sent {
  /** Where the "sent" entry stands in `Recording.things`. */
  readonly entry: number;
  /** The number of the instance it was sent to. */
  readonly to: number;
  readonly how: "made before" | "open";
  /** True where the instance's body had left a known value, and the call is that value. */
  readonly answered: boolean;
}

/** One instance a specialization made: the entries that open and close its body, and what was made and sent from inside it. */
export interface Instance {
  /** Its "instance" entry. */
  readonly entry: number;
  /** Its "done" entry; undefined where the body's end was not told: the steps did not cover it. */
  done?: number;
  /** Its number among the instances of its specialization, from 1. */
  readonly number: number;
  /** The function it is an instance of, in a few words. */
  readonly of: string;
  /** How many facts it was made knowing. */
  readonly knows: number;
  /** The instance that knows nothing, where this one was made for a knowledge. */
  readonly beside?: number;
  /** The "sent" entry of the call it was made for: told after its body is done. */
  madeFor?: number;
  /** The instance whose body was open when it was made, as a place in `Specialization.instances`; undefined at the top. */
  readonly parent?: number;
  /** The instances made while its body was open, as places in `Specialization.instances`. */
  readonly children: number[];
  /** The calls sent from its body to an instance that was not made for them. */
  readonly sent: Sent[];
  /** The entries where its body was evaluated once more ("again"). */
  readonly again: number[];
}

/** One specialization: what "begun" and "ended" enclose, and the instances made in it, in the order they were made. */
export interface Specialization {
  readonly begun: number;
  /** Its "ended" entry; undefined where the run stopped before it. */
  ended?: number;
  /** The function specialized, in a few words. */
  readonly of: string;
  /** True where that function was written in the program's own text. */
  readonly own: boolean;
  outcome?: string;
  spent?: number;
  readonly instances: Instance[];
  /** The instances made from the body of the function itself, outside any instance, as places in `instances`. */
  readonly top: number[];
  /** The calls sent from the body of the function itself to an instance not made for them. */
  readonly sent: Sent[];
  /** The specialization this one was begun inside, as a place in the list `specializations` gives. */
  readonly within?: number;
}

interface Tree {
  readonly all: Specialization[];
  /** For each entry, the specialization open around it, or -1. */
  readonly spec: Int32Array;
  /** For each entry, the instance whose body is open around it, as a place in its specialization's `instances`, or -1. */
  readonly body: Int32Array;
}

const trees = new WeakMap<Recording, Tree>();
function tree(r: Recording): Tree {
  let found = trees.get(r);
  if (found !== undefined) return found;
  const all: Specialization[] = [];
  const spec = new Int32Array(r.things.length).fill(-1);
  const body = new Int32Array(r.things.length).fill(-1);
  /** The specializations open, outermost first, each with the instance bodies open in it. */
  const open: { readonly at: number; readonly bodies: number[] }[] = [];
  const named = (t: Thing, role: string): string => {
    const v = t.values.find(([x]) => x === role);
    return v === undefined ? "?" : r.values[v[1]].short;
  };
  r.things.forEach((t, i) => {
    const what = t.kind === "specializing" ? String(t.detail?.what) : "";
    if (what === "begun") {
      const fn = t.values.find(([x]) => x === "function");
      all.push({ begun: i, of: named(t, "function"), own: fn !== undefined && r.values[fn[1]].at?.[0] === r.program, instances: [], top: [], sent: [], ...(open.length === 0 ? {} : { within: open[open.length - 1].at }) });
      open.push({ at: all.length - 1, bodies: [] });
    }
    const now = open[open.length - 1];
    if (now !== undefined) {
      const s = all[now.at];
      const inside = now.bodies[now.bodies.length - 1];
      if (what === "instance") {
        s.instances.push({
          entry: i,
          number: Number(t.detail?.instance),
          of: named(t, "function"),
          knows: t.values.filter(([x]) => x.startsWith("knows ") && x.endsWith(": is")).length,
          ...(t.detail?.beside === undefined ? {} : { beside: Number(t.detail.beside) }),
          ...(inside === undefined ? {} : { parent: inside }),
          children: [],
          sent: [],
          again: [],
        });
        (inside === undefined ? s.top : s.instances[inside].children).push(s.instances.length - 1);
        now.bodies.push(s.instances.length - 1);
      }
      if (what === "sent") {
        const how = String(t.detail?.how);
        if (how === "made") {
          const for_ = [...s.instances].reverse().find((n) => n.number === Number(t.detail?.instance));
          if (for_ !== undefined && for_.madeFor === undefined) for_.madeFor = i;
        }
        if (how === "made before" || how === "open") (inside === undefined ? s.sent : s.instances[inside].sent).push({ entry: i, to: Number(t.detail?.instance), how, answered: t.detail?.answered === true });
      }
      if (what === "again") s.instances.find((n) => n.number === Number(t.detail?.instance))?.again.push(i);
      spec[i] = now.at;
      body[i] = now.bodies[now.bodies.length - 1] ?? -1;
      if (what === "done") {
        const closed = now.bodies.pop();
        if (closed !== undefined) s.instances[closed].done = i;
      }
      if (what === "ended") {
        s.ended = i;
        s.outcome = String(t.detail?.outcome);
        s.spent = Number(t.detail?.spent);
        open.pop();
      }
    }
  });
  found = { all, spec, body };
  trees.set(r, found);
  return found;
}

/** The specializations of a run, in the order they began. Under the program's view, only those of a function written in the program (ruled 2026-12-10). */
export const specializations = (r: Recording, program = false): readonly Specialization[] => (program ? tree(r).all.filter((s) => s.own) : tree(r).all);

/**
 * What is open at a trace entry: the specialization around it, and the instance whose body is being
 * evaluated, each as a place (in the list `specializations(r)` gives, and in that specialization's
 * `instances`). Undefined where no specialization is open. `instance` is undefined in the body of the
 * function itself. An "instance" entry and its "done" count the body as open.
 */
export function openAt(r: Recording, entry: number): { readonly specialization: number; readonly instance?: number } | undefined {
  const t = tree(r);
  const s = t.spec[entry];
  if (s === undefined || s < 0) return undefined;
  return { specialization: s, ...(t.body[entry] < 0 ? {} : { instance: t.body[entry] }) };
}

const lapsing = new WeakMap<Recording, boolean>();
/**
 * True of a recording whose kernel told when facts go out of force: it holds a "lapsed" entry, or no
 * "learnt" at all. A recording made before the kernel told it holds "learnt" entries alone.
 */
export function tellsLapsed(r: Recording): boolean {
  let found = lapsing.get(r);
  if (found === undefined) {
    const what = (w: string): boolean => r.things.some((t) => t.kind === "specializing" && t.detail?.what === w);
    found = what("lapsed") || !what("learnt");
    lapsing.set(r, found);
  }
  return found;
}

/**
 * The facts in force in the body open at an entry, beside those the instance was made knowing: the places
 * of their "learnt" entries, oldest first. Those learnt inside an instance made from the body are not the
 * body's own and are left out. Each "learnt" is closed by a "lapsed", and the two nest as brackets do: a
 * "lapsed" takes the newest fact of the body out of force. At a "lapsed" entry its own fact is out.
 *
 * A recording made before the kernel told "lapsed" (`tellsLapsed` is false of it) cannot say what is in
 * force. Of it this gives the facts learnt so far, a condition learnt again replacing what was learnt of
 * it before, and a fact of a branch that has ended is still among them.
 */
export function factsAt(r: Recording, entry: number): number[] {
  const t = tree(r);
  const s = t.spec[entry];
  if (s === undefined || s < 0) return [];
  const b = t.body[entry];
  const from = b < 0 ? t.all[s].begun : t.all[s].instances[b].entry;
  if (tellsLapsed(r)) {
    const inForce: number[] = [];
    for (let i = from; i <= entry; i++) {
      const x = r.things[i];
      if (x.kind !== "specializing" || t.spec[i] !== s || t.body[i] !== b) continue;
      if (x.detail?.what === "learnt") inForce.push(i);
      else if (x.detail?.what === "lapsed") inForce.pop();
    }
    return inForce;
  }
  const latest = new Map<string, number>();
  for (let i = from; i <= entry; i++) {
    const x = r.things[i];
    if (x.kind !== "specializing" || x.detail?.what !== "learnt" || t.spec[i] !== s || t.body[i] !== b) continue;
    const condition = x.values.find(([role]) => role === "condition");
    const key = condition === undefined ? x.text : String(condition[1]);
    latest.delete(key);
    latest.set(key, i);
  }
  return [...latest.values()];
}

/**
 * A body of a specialization, before and after: the function as it was written, cut from its text, and
 * what the specializer left of it, written out. Of an instance, the function it is an instance of and the
 * body its "done" tells. With no instance, the function specialized and the function its "ended" made.
 * `written` is absent where the function has no place or its text was not at hand; `left` where the
 * recording's kernel did not tell it, or the body's end was not told.
 */
export function bodyOf(r: Recording, s: Specialization, n?: Instance): { readonly written?: { readonly at: Span; readonly text: string }; readonly left?: string } {
  const fn = r.things[n === undefined ? s.begun : n.entry].values.find(([role]) => role === "function");
  const at = fn === undefined ? undefined : r.values[fn[1]].at;
  const text = at === undefined ? null : r.sources[at[0]].text;
  const end = n === undefined ? s.ended : n.done;
  const left = end === undefined ? undefined : r.things[end].body;
  return { ...(at === undefined || text === null ? {} : { written: { at, text: text.slice(at[1], at[4]) } }), ...(left === undefined ? {} : { left }) };
}
