// The standard language, shipped built: its modules as records.
//
// Whose: the kernel stream (lane R). Chunk N2f of docs/plans/book-pass.md
// section 7, ruled by the maintainer on 2026-12-04 on PR #415. The
// platform's parser engine ships already built (next/ext/built.ts). So
// does the language the platform is used through: a text read as the
// standard language finds the module `standard` among the platform's
// modules, already made, and no text of it is read.
//
// The standard language's modules are the texts of next/ext/standard/lib/.
// They are written in Allegretto with words the bootstrap does not know,
// so only the engine builds them: the loader, started from the platform's
// records, loads one text that imports each, and every module is saved as
// it is made (next/ext/save.ts). That takes about half a minute.
//
// As with the platform's, the records are in no repository. `shipped()`
// gives the platform's modules and these after them: from a file under
// `dist/` where one was written for the texts as they are now, and
// otherwise made, and written there. The file is named by a hash of the
// platform's texts and of these, so a change to any is another file.
//
// A text beside a program hides a platform module of the same name
// (next/ext/lib/loader.alg), so a program with a `standard.alg` beside
// it is still given that text, read as Allegretto.

import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { readUnder } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { BUILT, platform, textsHash, type BuiltModule, type Platform } from "./built.js";
import type { Made } from "./capabilities.js";
import { start } from "./run.js";
import { save } from "./save.js";

/** Where the standard language's texts are. */
export const STANDARD = "next/ext/standard/lib";

/** The names of the standard language's modules: every text of its library that is no test. */
export function standardNames(): string[] {
  return fs
    .readdirSync(STANDARD)
    .filter((f) => f.endsWith(".alg") && !f.endsWith(".test.alg"))
    .map((f) => f.replace(/\.alg$/, ""))
    .sort();
}

/** The steps the specializing of one module of the standard language may take. The largest takes 25,000. */
export const SPECIALIZING = 2_000_000;

/** A hash of the platform's texts and the standard language's as they are now, and of how they are built. */
export function standardHash(): string {
  const hash = createHash("sha256");
  hash.update(`${textsHash()}\nspecialized ${SPECIALIZING}\n`);
  for (const name of standardNames()) hash.update(`${name}\n${fs.readFileSync(path.join(STANDARD, `${name}.alg`), "utf8")}\n`);
  return hash.digest("hex").slice(0, 32);
}

const fileOf = (hash: string): string => path.join(BUILT, `standard-${hash}.json`);
const nameOfPrimitive = (hash: string): string | undefined => [...shippedByName.values()].find((p) => p.hash === hash)?.name;

/** What building the standard language gave: its modules, each after those it imports, and the steps taken. */
export interface StandardBuilt {
  readonly modules: readonly BuiltModule[];
  readonly steps: number;
}

/**
 * Has the engine build the standard language's modules from their texts, starting from the platform's
 * records. Each record is loaded again on a kernel of its own, after the platform's, and must be the
 * module it was saved from. It throws where a text is refused or a record does not hold.
 */
export function standardByEngine(from: Platform = platform()): StandardBuilt {
  const names = standardNames();
  const started = start(from, { specializing: SPECIALIZING });
  const under = readUnder(process.cwd());
  const gathering = `${STANDARD}/built-by-engine.alg`;
  const made: Made[] = [];
  const loaded = started.load(gathering, (file) => (file === gathering ? `${names.map((n) => `import ${n}`).join("\n")}\n` : under(file)), (m) => made.push(m));
  if ("findings" in loaded) throw new Error(`a text of the standard language is refused: ${loaded.findings.join("; ")}`);
  // The text that gathers the modules is made last, and is no part of the language. What it declares names
  // each module it imports, with its identity.
  const [mine, gathered] = [made.slice(0, -1), made[made.length - 1]];
  const nameOf = new Map(gathered.declares.flatMap((d) => (d.role === "module" ? [[d.identity, d.name] as const] : [])));
  const fresh = createKernel();
  const prims = new Map([...shippedByName.values()].map((p) => [p.hash, fresh.primitiveFunction(p)] as const));
  for (const m of from.modules) load(fresh, m.record, prims);
  const modules = mine.map((m): BuiltModule => {
    const name = nameOf.get(m.identity);
    if (name === undefined) throw new Error(`the engine made a module, ${m.identity}, that is no text of the standard language`);
    const record = save(started.k, m.fn, m.keys, m.declares, nameOfPrimitive);
    const again = fresh.moduleOf(load(fresh, record, prims));
    if (again !== m.identity) throw new Error(`the record of ${name}, loaded again, is ${again} and not ${m.identity}`);
    return { name, identity: m.identity, record };
  });
  return { modules, steps: started.steps() };
}

/** The standard language's modules, built: those written for the texts as they are, or made by the engine and written. */
export function standardBuilt(from: Platform = platform()): readonly BuiltModule[] {
  const file = fileOf(standardHash());
  if (fs.existsSync(file)) return (JSON.parse(fs.readFileSync(file, "utf8")) as { modules: BuiltModule[] }).modules;
  const { modules } = standardByEngine(from);
  fs.mkdirSync(BUILT, { recursive: true });
  // Written beside and then renamed: two processes that both make the records leave one whole file.
  const beside = `${file}.${process.pid}.part`;
  fs.writeFileSync(beside, JSON.stringify({ modules }));
  fs.renameSync(beside, file);
  return modules;
}

/** What a launcher starts from: the platform's modules, and the standard language's after them. */
export function shipped(): Platform {
  const from = platform();
  return { madeBy: from.madeBy, modules: [...from.modules, ...standardBuilt(from)] };
}

if (process.argv[1] !== undefined && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const began = Date.now();
  const built = standardByEngine();
  for (const m of built.modules) console.log(`${m.name}  ${m.identity}  ${JSON.stringify(m.record).length} bytes`);
  console.log(`${built.modules.length} module(s) of the standard language built by the engine from their texts; ${built.steps} steps, ${Math.round((Date.now() - began) / 1000)} s`);
}
