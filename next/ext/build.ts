// The platform's modules, built by the engine from their own texts.
//
// Whose: the kernel stream (lane R). Chunk E10 of docs/plans/book-pass.md
// section 10: "the engine's own text read by the engine gives the
// engine".
//
//   npx tsx next/ext/build.ts            every module of the platform
//   npx tsx next/ext/build.ts set map    those named, and what they import
//
// A loader is started from the built records there are
// (next/ext/built.ts). It loads the texts of the platform's modules: the
// engine reads each in turns with its grammar, the meaning rules write
// its function, and the kernel makes the module. Each module is saved as
// it is made (next/ext/save.ts). Three things are then checked:
//
//   - each module made is one of the modules the loader was started
//     from, by identity: the engine reading its own text gives the engine
//   - each record saved, loaded in a kernel of its own, is that module
//   - every module asked for was made
//
// Where every module of the platform was built and the checks hold, the
// records are written as the platform's, made by the engine. Reading the
// whole platform takes some minutes, so this is a command; the suite
// does it for one small module (next/ext/built.test.ts).

import * as fs from "node:fs";
import { readUnder } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import { load, type SavedProgram } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { importing, LIBRARY, platform, platformNames, writePlatform, type BuiltModule, type Platform } from "./built.js";
import type { Made } from "./capabilities.js";
import { start } from "./run.js";
import { save } from "./save.js";

/** What building gave: the modules made, each with its record; what does not hold; and the steps taken. */
export interface Built {
  readonly modules: readonly BuiltModule[];
  readonly problems: readonly string[];
  readonly steps: number;
}

const nameOfPrimitive = (hash: string): string | undefined => [...shippedByName.values()].find((p) => p.hash === hash)?.name;

/** Has the engine build the modules named, and what they import, from their texts, starting from `from`. */
export function builtByEngine(names: readonly string[], from: Platform = platform()): Built {
  const started = start(from);
  const under = readUnder(process.cwd());
  const gathering = `${LIBRARY}/built-by-engine.alg`;
  const made: Made[] = [];
  const loaded = started.load(gathering, (file) => (file === gathering ? importing(names) : under(file)), (m) => made.push(m));
  const problems: string[] = "findings" in loaded ? [...loaded.findings] : [];
  const byIdentity = new Map(from.modules.map((m) => [m.identity, m.name] as const));
  const modules: BuiltModule[] = [];
  // A kernel of its own for the records: each is loaded after those it imports, as a launcher loads them.
  const fresh = createKernel();
  const prims = new Map([...shippedByName.values()].map((p) => [p.hash, fresh.primitiveFunction(p)] as const));
  for (const m of made) {
    const name = byIdentity.get(m.identity);
    // The text that gathers the modules is a module too, and no part of the platform.
    if (name === undefined) {
      if (m.declares.some((d) => d.role === "module") && made.indexOf(m) === made.length - 1) continue;
      problems.push(`the engine made a module, ${m.identity}, that is none the loader was started from`);
      continue;
    }
    let record: SavedProgram;
    try {
      record = save(started.k, m.fn, m.keys, m.declares, nameOfPrimitive);
      const again = fresh.moduleOf(load(fresh, record, prims));
      if (again !== m.identity) problems.push(`the record of ${name}, loaded again, is ${again} and not ${m.identity}`);
    } catch (x) {
      problems.push(`${name} is not saved: ${x instanceof Error ? x.message : String(x)}`);
      continue;
    }
    modules.push({ name, identity: m.identity, record });
  }
  for (const name of names) if (!modules.some((m) => m.name === name)) problems.push(`the module ${name} was not made`);
  return { modules, problems, steps: started.steps() };
}

if (process.argv[1] !== undefined && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const asked = process.argv.slice(2);
  const all = platformNames();
  const from = platform();
  const began = Date.now();
  const built = builtByEngine(asked.length > 0 ? asked : all, from);
  for (const m of built.modules) console.log(`${m.name}  ${m.identity}  ${JSON.stringify(m.record).length} bytes`);
  for (const p of built.problems) console.log(`PROBLEM: ${p}`);
  console.log(`${built.modules.length} module(s) built by the engine from their texts, started from records made by ${from.madeBy}; ${built.problems.length} problem(s); ${built.steps} steps, ${Math.round((Date.now() - began) / 1000)} s`);
  if (built.problems.length === 0 && all.every((n) => built.modules.some((m) => m.name === n))) console.log(`written as the platform's: ${writePlatform({ modules: built.modules, madeBy: "the engine" })}`);
  process.exitCode = built.problems.length === 0 ? 0 : 1;
}
