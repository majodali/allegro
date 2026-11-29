// The engine and the loader, built: the platform's modules as records.
//
// Whose: the kernel stream (lane R). Chunk E10 of docs/plans/book-pass.md
// section 10. Decision: "The platform's parser engine ships already
// built": nothing has to be parsed before a parser exists.
//
// The platform's modules are the texts of next/ext/lib/: the engine, the
// grammar of Allegretto, the meaning rules, the reader and the loader,
// and what they are written with. Built, each is a saved program
// (next/kernel/saved-program.ts). A launcher loads the records and has a
// loader that works, with no text read.
//
// The records are in no repository. `platform()` gives them: from a file
// under `dist/`, which is not committed, where one was written for the
// texts as they are now; and otherwise made, and written there. They are
// made in one of two ways, which give the same modules by identity:
//
//   by the bootstrap    its driver reads the texts and emits the records
//                       (about a second); this is how the first set is
//                       made, until the bootstrap goes in chunk E11
//   by the engine       `npx tsx next/ext/build.ts`: the loader, started
//                       from the records there are, loads every text
//                       with the engine and each module is saved as it
//                       is made (some minutes). That is the engine
//                       reading its own text, and the command checks
//                       that each module is the one it was started from
//
// The file is named by a hash of the texts, so a change to any of them
// is another file and no record can be stale.

import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { drive } from "../bootstrap/driver.js";
import { readUnder } from "../corpus/allegretto.js";
import type { Declaration } from "../kernel/interface.js";
import { encode, type SavedProgram } from "../kernel/saved-program.js";

/** Where the platform's texts are, and where built records are kept. */
export const LIBRARY = "next/ext/lib";
export const BUILT = "dist/next-built";

/** One of the platform's modules, built. */
export interface BuiltModule {
  /** The name a text imports it by. */
  readonly name: string;
  /** Its identity, as the kernel gives it. */
  readonly identity: string;
  readonly record: SavedProgram;
}

/** The platform's modules, each after those it imports, and who made the records. */
export interface Platform {
  readonly modules: readonly BuiltModule[];
  readonly madeBy: "the bootstrap" | "the engine";
}

/** The names of the platform's modules: every text of the library that is no test. */
export function platformNames(): string[] {
  return fs
    .readdirSync(LIBRARY)
    .filter((f) => f.endsWith(".alg") && !f.endsWith(".test.alg"))
    .map((f) => f.replace(/\.alg$/, ""))
    .sort();
}

/** A hash of the platform's texts as they are now: what a set of records is the records of. */
export function textsHash(): string {
  const hash = createHash("sha256");
  for (const name of platformNames()) hash.update(`${name}\n${fs.readFileSync(path.join(LIBRARY, `${name}.alg`), "utf8")}\n`);
  return hash.digest("hex").slice(0, 32);
}

const fileOf = (hash: string): string => path.join(BUILT, `platform-${hash}.json`);

/** What a record declares, as the kernel takes it. */
export const declarationsOf = (record: SavedProgram): Declaration[] =>
  record.declares.map((d) => (d.identity === undefined ? { role: d.role, name: d.name } : { role: d.role, name: d.name, identity: d.identity }) as Declaration);

/**
 * One text that imports each of the modules named: whoever loads it makes each of them once, after those it
 * imports. The text declares what any of them declares, since an import is handed what its module declares
 * by name.
 */
export function importing(names: readonly string[]): string {
  const headers = new Set(names.flatMap((n) => [...fs.readFileSync(path.join(LIBRARY, `${n}.alg`), "utf8").matchAll(/^(capability|input) ([a-z_][a-z0-9_]*)$/gm)].map((m) => m[0])));
  return `${[...headers].sort().join("\n")}\n${names.map((n) => `import ${n}`).join("\n")}\n`;
}

/** The platform's modules as the bootstrap emits them from their texts. */
export function platformByBootstrap(): Platform {
  const driven = drive(importing(platformNames()), `${LIBRARY}/platform.alg`, readUnder(process.cwd()));
  if (!driven.ok) throw new Error(`a text of the platform is refused: ${driven.findings.map((f) => `${f.file}: ${f.message}`).join("; ")}`);
  const modules = driven.records.slice(0, -1).map((r): BuiltModule => ({ name: path.basename(r.file, ".alg"), identity: r.identity, record: JSON.parse(encode(r.program)) as SavedProgram }));
  return { modules, madeBy: "the bootstrap" };
}

/** Writes a set of records as the records of the texts as they are now. */
export function writePlatform(platform: Platform): string {
  fs.mkdirSync(BUILT, { recursive: true });
  const file = fileOf(textsHash());
  // Written beside and then renamed: two processes that both make the records leave one whole file.
  const beside = `${file}.${process.pid}.part`;
  fs.writeFileSync(beside, JSON.stringify({ madeBy: platform.madeBy, modules: platform.modules.map((m) => ({ name: m.name, identity: m.identity, record: m.record })) }));
  fs.renameSync(beside, file);
  return file;
}

/** The records written for the texts as they are now, or undefined where none were. */
export function readPlatform(): Platform | undefined {
  const file = fileOf(textsHash());
  if (!fs.existsSync(file)) return undefined;
  return JSON.parse(fs.readFileSync(file, "utf8")) as Platform;
}

/** The platform's modules, built: those written for the texts as they are, or made by the bootstrap and written. */
export function platform(): Platform {
  const written = readPlatform();
  if (written !== undefined) return written;
  const made = platformByBootstrap();
  writePlatform(made);
  return made;
}
