// Runs a text and records the run.
//
// The text is loaded and run as next/ext/run.ts runs one (`runFile`): by the loader written in Allegretto,
// with the capability `output`. A text of the standard language is read in its usual configuration
// (next/ext/standard/configuration.ts). The loading is not recorded: `runFile` tells an observer of the run
// only.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import * as fs from "node:fs";

import { runFile } from "../ext/run.js";
import { HANDED, LANGUAGE } from "../ext/standard/configuration.js";
import { recorder, type RecorderOptions } from "./record.js";
import type { Recording } from "./recording.js";

export interface RunOptions extends RecorderOptions {
  /** The notation the text is in: the standard language where not said. */
  readonly notation?: "standard" | "allegretto";
  /** Lines the text is handed after the configuration's own, in Allegretto: an import, a binding. */
  readonly handed?: string;
}

const texts = new Map<string, string | undefined>();
/** The text of a file on disk, read once. */
const onDisk = (source: string): string | undefined => {
  if (!texts.has(source)) texts.set(source, fs.existsSync(source) && fs.statSync(source).isFile() ? fs.readFileSync(source, "utf8") : undefined);
  return texts.get(source);
};

/** Runs the text named `file` and gives the recording of the run. `text` is the file's text; where it is not given the file is read from disk. */
export function recorded(file: string, text?: string, options: RunOptions = {}): Recording {
  const read = (f: string): string | undefined => (f === file && text !== undefined ? text : onDisk(f));
  const r = recorder(read, file, options);
  const standard = options.notation !== "allegretto";
  const handed = `${standard ? HANDED : ""}${options.handed ?? ""}`;
  const ran = runFile(file, read, {}, undefined, standard ? LANGUAGE : [], handed === "" ? undefined : handed, r.observer);
  return r.finish({ printed: ran.lines, findings: ran.findings, ...(ran.refuted === undefined ? {} : { refuted: ran.refuted }), steps: ran.steps });
}
