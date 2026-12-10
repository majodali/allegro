// What the trace page works out of a recording, as functions that touch no document.
//
// The page (main.ts) draws; this file decides: which things are shown, which comes next, what a place is
// called. It is tested in Node (../trace.test.ts) and bundled into the page.
//
// Stepping has two scales (the plan's section 1). The fine scale is one trace entry: `step`. The coarse
// scale is the debugger's: `stepLine`, `stepOver`, `stepOut` and `runTo`. Every coarse step is made of fine
// ones and lands on an entry that is shown, so nothing a coarse step passes is out of reach.
//
// Whose: the trace observer stream (lane T). Chunks T1 and T2 of docs/plans/trace-observer.md.

import type { Recording, Span, Thing } from "../recording.js";

/** What of a recording the page shows. Each part left out, or empty, hides nothing. */
export interface View {
  /** Only the entries about a part of the program's own text. */
  readonly own: boolean;
  /** The kinds hidden. */
  readonly hidden?: readonly string[];
  /** Hide the entries of what was evaluated ahead of what is done. */
  readonly done?: boolean;
  /** Only the entries whose line of words holds this, whatever the case of its letters: a function's name, for one. */
  readonly find?: string;
}

/** True of a thing about a part written in the program's own text. */
export const isOwn = (r: Recording, t: Thing): boolean => t.at !== undefined && t.at[0] === r.program;

/** The things shown under a view, as their places in `Recording.things`, in order. */
export function shown(r: Recording, view: View): number[] {
  const out: number[] = [];
  const hidden = new Set(view.hidden ?? []);
  const find = (view.find ?? "").trim().toLowerCase();
  r.things.forEach((t, i) => {
    if (view.own && !isOwn(r, t)) return;
    if (hidden.has(t.kind)) return;
    if (view.done === true && t.ahead) return;
    if (find !== "" && !t.text.toLowerCase().includes(find)) return;
    out.push(i);
  });
  return out;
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
 * from here is passed. The depth is the specializations and instance bodies open: the kernel does not yet
 * tell a call's end (the plan's need 2), so a call is not stepped over.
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
 * the steps the evaluation spent from one to the other. The kernel tells the steps only with some kinds
 * (the plan's need 1). Where either entry carries none, the steps are those between the nearest entries
 * before each that do, and `exact` is false; where there is none before, or the same entry is nearest to
 * both, the steps are not known.
 */
export function between(r: Recording, a: number, b: number): { readonly entries: number; readonly steps?: number; readonly exact: boolean } {
  const [from, to] = a <= b ? [a, b] : [b, a];
  const entries = Math.max(0, to - from - 1);
  const stepsAt = (i: number): { steps: number; at: number } | undefined => {
    for (let p = i; p >= 0; p--) {
      const s = r.things[p].steps;
      if (s !== undefined) return { steps: s, at: p };
    }
    return undefined;
  };
  const [x, y] = [stepsAt(from), stepsAt(to)];
  // Where the same entry stands for both, nothing is known of the steps between them.
  if (x === undefined || y === undefined || (x.at === y.at && from !== to)) return { entries, exact: false };
  return { entries, steps: y.steps - x.steps, exact: x.at === from && y.at === to };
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
