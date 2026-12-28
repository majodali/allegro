// `npm run allegretto`, another name for the entry `allegro`. It runs
// the same code, `main` of next/launch/allegro.ts, under its own name, so
// the usage it prints names `npm run allegretto`, and nothing that spawns
// this file changes. It reads Allegretto where no source names a language;
// `npm run allegro` reads the standard language. It stays until the tests have moved to `allegro`.
//
//   npm run allegretto -- <file.alg> [flags]
//   npm run allegretto -- run|check|test <file.alg> [flags]
//   npx tsx next/launch/allegretto.ts <file.alg> [flags]
//
// The commands, the flags, what each prints and the exit code are said in
// next/launch/allegro.ts.

import * as path from "path";
import { main } from "./allegro.js";
import { ALLEGRETTO } from "./language.js";

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname))
  await main(process.argv.slice(2), "npm run allegretto", ALLEGRETTO);
