// `npm run allegretto`, another name for the entry `allegro` (B-196 (the
// rebuild's acceptance side), chunk Q14 (the commands), part 1). It runs
// the same code, `main` of next/launch/allegro.ts, under its own name, so
// the usage it prints names `npm run allegretto`, and nothing that spawns
// this file changes. It reads Allegretto where no source names a language;
// `npm run allegro` reads the standard language. It stays until the tests have moved to `allegro`
// (the maintainer, 2026-12-01).
//
//   npm run allegretto -- <file.alg> [flags]
//   npm run allegretto -- run|check|test <file.alg> [flags]
//   npx tsx next/launch/allegretto.ts <file.alg> [flags]
//
// The commands, the flags, what each prints and the exit code are said in
// next/launch/allegro.ts. Before chunk Q14 this file was the command
// itself: it emitted the text and the texts it imports with the
// bootstrap's driver (next/bootstrap/driver.ts) and launched the records
// with next/launch/terminal.ts, in one step. The entry does the same.

import * as path from "path";
import { main } from "./allegro.js";
import { ALLEGRETTO } from "./language.js";

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname))
  await main(process.argv.slice(2), "npm run allegretto", ALLEGRETTO);
