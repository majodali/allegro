// `npm run build:next` (B-196 (the rebuild's acceptance side)): makes the
// records the new tree's commands and tests start from, before any of them
// needs one.
//
// The records are the platform's modules and the standard language's, as
// `shipped` of next/ext/shipped.ts gives them. They are kept under
// `dist/next-built/`, in files named by a hash of the texts they are made
// from, and made the first time something calls for them, which takes
// minutes. In a fresh checkout every test file that calls for them first
// makes them itself, several at once. This command makes them once, so CI
// does it in one job and hands the directory to the jobs that run the
// tests (.github/workflows/ci.yml).
//
// It prints each file there is afterwards and the seconds it took. Where
// the records are there already it reads them and makes nothing.

import * as fs from "node:fs";
import * as path from "node:path";
import { BUILT } from "../ext/built.js";
import { shipped } from "../ext/shipped.js";

const began = Date.now();
const had = new Set(fs.existsSync(BUILT) ? fs.readdirSync(BUILT) : []);
const { modules, madeBy } = shipped();
for (const f of fs.readdirSync(BUILT).sort()) console.log(`${path.join(BUILT, f)}  ${fs.statSync(path.join(BUILT, f)).size} bytes  ${had.has(f) ? "was there" : "made"}`);
console.log(`${modules.length} module(s) shipped, the platform's made by ${madeBy}; ${Math.round((Date.now() - began) / 1000)} s`);
