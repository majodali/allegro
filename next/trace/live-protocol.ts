// What the trace page and the local server of a live session say to each other (chunk T4).
//
// The page asks for a step; the server advances the run and answers with what the recording gained. Both
// are plain data, written as JSON. This file imports nothing of Node, so the page's bundle may hold it.
//
// Whose: the trace observer stream (lane T). Chunk T4 of docs/plans/trace-observer.md.

import type { Evaluated, Pause, Standing } from "./live.js";
import type { Differs, StepKind, View } from "./page/model.js";
import type { Ended, Recording, Snapshot, Source, Thing } from "./recording.js";

/** A step asked of the server: its kind, the entry it is taken from, what the page shows, and the lines marked. */
export interface StepAsked {
  /** "run" goes to the next marked line, or to the end where none is met. */
  readonly kind: StepKind | "run";
  readonly from?: number;
  readonly view: View;
  /** The marked lines, each as `lineOf` says a line. */
  readonly marks: readonly string[];
}

/** What a step gave: what the recording gained, and how the session stands. */
export interface StepGave {
  /** The entries told since the page last heard, and the place of the first in the recording's `things`. */
  readonly thingsFrom: number;
  readonly things: readonly Thing[];
  readonly valuesFrom: number;
  readonly values: readonly Snapshot[];
  readonly sourcesFrom: number;
  readonly sources: readonly Source[];
  /** Entries told before `thingsFrom` that have changed: a call that has since ended. */
  readonly changed: readonly (readonly [at: number, thing: Thing])[];
  readonly ended: Ended;
  readonly standing: Standing;
  /** The entry the step stopped at. Undefined where the run ended, or was stopped only so that the page may look up. */
  readonly at?: number;
  readonly pause?: Pause;
}

/** An expression asked for at a pause: its text, and the number of the open call whose scope it is read in. */
export interface EvaluateAsked {
  readonly text: string;
  readonly within: number;
}

/** What it gave, and the values the recording gained for it. */
export interface EvaluateGave extends Evaluated {
  readonly valuesFrom: number;
  readonly values: readonly Snapshot[];
}

/** The program's text as edited in the page, to run again, and what the page shows. */
export interface AgainAsked {
  readonly text: string;
  readonly view: View;
}

/**
 * What running again gave: the recording of a whole run of the text as it was, the recording of a whole run
 * of the text as edited, and where the second first differs from the first under the view asked with.
 */
export interface AgainGave {
  readonly before: Recording;
  readonly after: Recording;
  readonly differs?: Differs;
}

/** How a session stands when its page opens. */
export interface LiveStart {
  readonly standing: Standing;
  /** True where the server runs a text again when the page asks (chunk T5). */
  readonly again?: boolean;
  readonly pause?: Pause;
}
