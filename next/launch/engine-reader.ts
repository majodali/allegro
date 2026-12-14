// A text read by the engine (B-196 (the rebuild's acceptance side), chunk
// Q11 (a text in the standard language, read by the engine)): the second
// reader of the launch side. It gives what the bootstrap's driver
// (next/bootstrap/driver.ts) gives, saved-program records, so the launcher
// and its interface do not change.
//
// How. One kernel, started from the shipped records (`shipped` of
// next/ext/shipped.ts: the platform's modules and the standard language's),
// holds the loader (`start` of next/ext/run.ts). The loader reads the text
// through the reader of texts it is handed, in the language it is handed,
// and makes a module of the text and of each text it imports. Each module
// made is heard (`Made` of next/ext/capabilities.ts) and saved as a record
// (`save` of next/ext/save.ts), as `standardByEngine` of next/ext/shipped.ts
// saves the standard language's own modules.
//
// What it gives: the text's record last, and before it the record of every
// module the text imports, directly or through another, each after the
// modules it imports, each once. A module the reading did not make is a
// shipped one, such as `standard` and what it imports: its record is the
// shipped record of that identity. A record no module of the text needs is
// not given. Where the loader refuses the text, it gives the findings, each
// with its file, and with its line and column where the loader names them:
// on the command line `file:line:column: message`, as the driver's findings
// are written (`describeDriveFinding` of next/bootstrap/driver.ts), or
// `file: message` where the loader names no place.
//
// One reading kernel serves a process, as `runFile`'s does in
// next/ext/run.ts: starting it is most of the time of a short reading. It
// is the kernel stream's default variant. The kernel a launch runs on is
// the launch's own: the records are loaded into it as any other records
// are. The steps of a reading are the reading kernel's, and no budget of
// the launch counts them.
//
// The shipped records are read from `dist/next-built/` under the working
// directory, and written there the first time, which takes minutes
// (next/ext/shipped.ts). So a command that reads the standard language runs
// from the repository's root.
//
// Used by `npm run allegro` with `--language standard`
// (next/launch/allegro.ts) and by the corpus's runner for a program with
// the line `// language: standard` (next/corpus/allegretto.ts). Tested by
// next/launch/engine-reader.test.ts, on both kernel variants.

import type { ReadText } from "../bootstrap/driver.js";
import type { Made } from "../ext/capabilities.js";
import { start, type Started } from "../ext/run.js";
import { save } from "../ext/save.js";
import { shipped } from "../ext/shipped.js";
import { HANDED, LANGUAGE } from "../ext/standard/configuration.js";
import type { SavedProgram } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

/** A notation the engine reads a text in: the path of the language, and the lines every text is handed. */
export interface Notation {
  /** The path of a notation, as a `use` line writes one. */
  readonly language: readonly string[];
  /** The lines a text is handed, in Allegretto; none where a text is handed nothing. */
  readonly handed?: string;
}

/** The standard language in its usual configuration (next/ext/standard/configuration.ts). */
export const STANDARD_NOTATION: Notation = { language: LANGUAGE, handed: HANDED };

/** One record the reading gives: its module's identity, the record, and whether the reading kernel made it or it is shipped. */
export interface EngineRecord {
  readonly identity: string;
  readonly program: SavedProgram;
  readonly made: boolean;
}

/** Why the loader gave no module: what it said, in the file it said it of, at the place it names where it names one. */
export interface EngineFinding {
  readonly file: string;
  readonly at?: { readonly line: number; readonly column: number };
  readonly message: string;
}

/** What a reading gives: the records in the order they are loaded, the text's last; or the findings. The steps are the reading kernel's. */
export type EngineReading =
  | { readonly ok: true; readonly records: readonly EngineRecord[]; readonly steps: number }
  | { readonly ok: false; readonly findings: readonly EngineFinding[]; readonly steps: number };

/** One line for a finding, for a person: `file:line:column: message`, as the driver's are written, or `file: message` where it has no place. */
export function describeEngineFinding(f: EngineFinding): string {
  return f.at === undefined ? `${f.file}: ${f.message}` : `${f.file}:${f.at.line}:${f.at.column}: ${f.message}`;
}

let reading: Started | undefined;
let shippedByIdentity: ReadonlyMap<string, SavedProgram> | undefined;
/** Every module the reading kernel made, by identity: a later reading may import one without the loader making it again. */
const everMade = new Map<string, Made>();

/** The reading kernel of this process, started on first use, and the shipped records by identity. */
function readingKernel(): { readonly started: Started; readonly byIdentity: ReadonlyMap<string, SavedProgram> } {
  if (reading === undefined || shippedByIdentity === undefined) {
    const built = shipped();
    shippedByIdentity = new Map(built.modules.map((m) => [m.identity, m.record] as const));
    reading = start(built);
  }
  return { started: reading, byIdentity: shippedByIdentity };
}

/** Starts the reading kernel of this process where it is not started yet. Gives the steps starting took, 0 where it was started. */
export function startReading(): number {
  if (reading !== undefined) return 0;
  return readingKernel().started.steps();
}

const nameOfPrimitive = (hash: string): string | undefined => [...shippedByName.values()].find((p) => p.hash === hash)?.name;

/**
 * The finding of the loader's line `file: message`, where the message may
 * begin `line:column: `. The file is the longest of the files read that the
 * line begins with, else the part before the first `: `.
 */
function findingOf(line: string, files: readonly string[]): EngineFinding {
  const file = files.filter((f) => line.startsWith(`${f}: `)).sort((a, b) => b.length - a.length)[0];
  const cut = file !== undefined ? file.length : line.indexOf(": ");
  if (cut < 0) return { file: "", message: line };
  const said = line.slice(cut + 2);
  const placed = /^(\d+):(\d+): (.*)$/s.exec(said);
  return placed === null
    ? { file: line.slice(0, cut), message: said }
    : { file: line.slice(0, cut), at: { line: Number(placed[1]), column: Number(placed[2]) }, message: placed[3] };
}

/**
 * Has the loader read the text of `file` through `readText`, in `notation`,
 * on the reading kernel of this process. Gives the records the launcher
 * loads, the text's last, or the loader's findings.
 */
export function readByEngine(file: string, readText: ReadText, notation: Notation = STANDARD_NOTATION): EngineReading {
  const { started, byIdentity } = readingKernel();
  const before = started.steps();
  const read: string[] = [];
  const loaded = started.load(
    file,
    (f) => {
      read.push(f);
      return readText(f);
    },
    (m) => void everMade.set(m.identity, m),
    notation.language,
    notation.handed,
  );
  const steps = started.steps() - before;
  if ("findings" in loaded) return { ok: false, findings: loaded.findings.map((line) => findingOf(line, [file, ...read])), steps };
  // Each module the text needs, each after those it imports: a module the reading kernel made is saved, any other is shipped.
  const records: EngineRecord[] = [];
  const given = new Set<string>();
  const give = (identity: string): void => {
    if (given.has(identity)) return;
    given.add(identity);
    const m = everMade.get(identity);
    const program = m === undefined ? byIdentity.get(identity) : save(started.k, m.fn, m.keys, m.declares, nameOfPrimitive);
    if (program === undefined) throw new Error(`${file}: the text needs the module ${identity}, which this reading did not make and nothing shipped is`);
    for (const d of program.declares) if (d.role === "module" && d.identity !== undefined) give(d.identity);
    records.push({ identity, program, made: m !== undefined });
  };
  give(loaded.identity);
  return { ok: true, records, steps };
}
