// The usual configuration of the standard language: what whoever begins a reading says.
//
// Whose: the kernel stream (lane R). Chunk N3 of docs/plans/book-pass.md
// section 7, second part, by the maintainer's rulings of 2026-12-04 on
// docs/records/book-pass/m4-types-slice.md section 8 (asks 2 and 3).
//
// A program of the standard language writes `print(1 + 2)` and nothing
// above it. So a text read in this configuration is handed, as if it
// wrote them first (next/ext/lib/loader.alg, "What a text is handed"):
//
//   capability output      which whoever runs the text grants or withholds
//   import standard        the module, shipped built (next/ext/shipped.ts)
//   print                  writes what the value's type says it shows
//   Int, Float, ...        the module's types, by their names
//
// A text that binds one of these names itself has its own. This is one
// configuration, the common one, and no rule of the language: a reading
// may hand other lines, or none, and then a text writes all it uses.

import * as fs from "node:fs";
import type { Plain } from "../../launch/launcher.js";
import { runFile, type Ran } from "../run.js";

/** The notation a text is read with: the standard module's `language`. */
export const LANGUAGE: readonly string[] = ["standard", "language"];

/** The types of the standard module that a text is handed by name. */
export const TYPES: readonly string[] = ["Int", "Float", "String", "Bool", "Array", "Object", "Function", "None", "Error", "Type", "Interface", "Any"];

/** The lines a text is handed, in Allegretto. */
export const HANDED = `capability output\nimport standard\nprint(v) => output.write(standard.shown(v))\n${TYPES.map((n) => `${n} = standard.${n}`).join("\n")}\n`;

const under = (file: string): string | undefined => (fs.existsSync(file) && fs.statSync(file).isFile() ? fs.readFileSync(file, "utf8") : undefined);

/** Runs the text of a file as a program of the standard language in the usual configuration. */
export function runStandard(file: string, readText: (file: string) => string | undefined = under, inputs: Readonly<Record<string, Plain>> = {}): Ran {
  return runFile(file, readText, inputs, undefined, LANGUAGE, HANDED);
}
