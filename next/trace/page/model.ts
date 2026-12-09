// What the trace page works out of a recording, as functions that touch no document.
//
// The page (main.ts) draws; this file decides: which things are shown, which comes next, what a place is
// called. It is tested in Node (../trace.test.ts) and bundled into the page.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import type { Recording, Span, Thing } from "../recording.js";

/** What of a recording the page shows. */
export interface View {
  /** Only the things about a part of the program's own text. */
  readonly own: boolean;
}

/** True of a thing about a part written in the program's own text. */
export const isOwn = (r: Recording, t: Thing): boolean => t.at !== undefined && t.at[0] === r.program;

/** The things shown under a view, as their places in `Recording.things`, in order. */
export function shown(r: Recording, view: View): number[] {
  const out: number[] = [];
  r.things.forEach((t, i) => {
    if (!view.own || isOwn(r, t)) out.push(i);
  });
  return out;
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
