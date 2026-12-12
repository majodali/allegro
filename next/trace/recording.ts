// The form of a recording: one run of a program, as data.
//
// A recording holds the texts read, every thing the kernel told (`Observed` of next/kernel/interface.ts) in
// order, and a snapshot of each value those name. It holds no reference into a kernel: the trace page
// (page/) reads it in a browser, where there is none.
//
// Whose: the trace observer stream (lane T). docs/plans/trace-observer.md, section 1 defines the terms and
// chunk T1 of its section 5 asks for this file. It imports nothing, so that the page can import it.

/** The version of this form. A reader refuses a recording of another version. */
export const RECORDING_VERSION = 3;

/**
 * Where a part was written: `Place` of the kernel's interface, as seven numbers, since a recording holds
 * one for nearly every thing and value. The source is its place in `Recording.sources`. A start or an end is
 * the characters before it in the text from 0, its line from 1, and its column from 1; the end is the point
 * after the part's last character.
 */
export type Span = readonly [source: number, startIndex: number, startLine: number, startColumn: number, endIndex: number, endLine: number, endColumn: number];

/** A value named by a thing told, or by another snapshot: its role there, and its place in `Recording.values`. */
export type Named = readonly [role: string, value: number];

/** One text a place names: its name as the kernel was given it, and the text, or null where it was not at hand. */
export interface Source {
  readonly name: string;
  readonly text: string | null;
}

/**
 * A value as the recorder read it when it was told.
 *
 * `kind` is the kernel's kind, or "unreadable" where the kernel refused the reading. `short` is the value in
 * a few words. The rest is there where the kind has it: a structure's entries, an expression's function and
 * arguments, a function's parameters and body. `fields` are the metadata fields the value carries.
 * `cut` says the recorder stopped here, at its depth or its count: there is more in the kernel than is shown.
 */
export interface Snapshot {
  readonly kind: string;
  readonly short: string;
  readonly at?: Span;
  /** A structure's entries, each under its key, or under its position where it has none. */
  readonly entries?: readonly Named[];
  /** An expression's function and arguments; a composed function's parameters and body. */
  readonly parts?: readonly Named[];
  /** The metadata fields the value carries, by the name each is registered under. */
  readonly fields?: readonly Named[];
  /** The kernel's record of a claim's outcome on the value. */
  readonly outcome?: string;
  /** The expression the value came from, where the kernel kept one. */
  readonly origin?: number;
  readonly cut?: boolean;
}

/**
 * One thing the kernel told: a trace entry, as the page and the command's messages call it. The names of
 * this type and of `Recording.things` stay for now (the maintainer, 2026-12-09).
 */
export interface Thing {
  /** The kind, as `Observed` has it: branch, call, result, bound, claim, effect, refutation, specializing. */
  readonly kind: string;
  readonly at?: Span;
  /**
   * True where the part is an expression a reader made around what was written, and not what was written: it
   * carries the place of its own function or of an argument. The claim a statement stands for is one, and so
   * is a call the standard language makes around a call.
   */
  readonly made?: boolean;
  /** True where the part was evaluated ahead of what is done. */
  readonly ahead: boolean;
  /** The steps the evaluation had spent when it was told. */
  readonly steps: number;
  /** How many calls, specializations and instance bodies were open when it was told. A call and its result have the same depth. */
  readonly depth: number;
  /** The call it was told within: the place in `Recording.things` of the innermost call open; absent at the top. */
  readonly within?: number;
  /** Of a call: the place of its result, where the kernel told one. A call refuted or cut off on the way has none. */
  readonly gave?: number;
  /** Of a result: the place of its call. */
  readonly ends?: number;
  /**
   * Of the end of an instance's body ("done", "again"): the body as it was left, written out in lines. Of
   * the end of a specialization that made a function: that function, written out. Absent of a recording
   * whose kernel did not tell them.
   */
  readonly body?: string;
  /** The thing in one line of words. */
  readonly text: string;
  /** What the kernel told of it that is no value: which branch, the outcome, the reason. */
  readonly detail?: Readonly<Record<string, string | number | boolean>>;
  /** The values it names. */
  readonly values: readonly Named[];
}

/** How the run ended. */
export interface Ended {
  /** The lines the program wrote. */
  readonly printed: readonly string[];
  /** Why the text was not loaded; none where it ran. */
  readonly findings: readonly string[];
  /** The reason, where the evaluation ended refuted. */
  readonly refuted?: string;
  /** The steps of loading and of the run together. */
  readonly steps: number;
}

/** One run. */
export interface Recording {
  readonly version: typeof RECORDING_VERSION;
  /** The program's own text: its place in `sources`. */
  readonly program: number;
  /** Each source a place names. */
  readonly sources: readonly Source[];
  readonly things: readonly Thing[];
  readonly values: readonly Snapshot[];
  readonly ended: Ended;
  /** Present where the recorder stopped keeping things at its limit: how many the kernel told in all. */
  readonly told?: number;
}

/** Why a value is no recording this page can read, or undefined where it is one. */
export function refusal(r: unknown): string | undefined {
  if (typeof r !== "object" || r === null) return "it is not a recording";
  const v = (r as { version?: unknown }).version;
  if (v !== RECORDING_VERSION) return `it is a recording of version ${String(v)}, and this reader reads version ${RECORDING_VERSION}`;
  return undefined;
}
