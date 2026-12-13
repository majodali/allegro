// Makes the trace page of a recording: one self-contained .html file.
//
// The page's code (page/main.ts and what it imports) is bundled by esbuild, which the project already has
// for the present tree's web bundle. The style sheet and the recording are put in the same file, so the
// page opens from disk with nothing beside it and asks nothing of a network.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { buildSync } from "esbuild";

import type { LiveStart } from "./live-protocol.js";
import type { Recording } from "./recording.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));

let bundled: string | undefined;
/** The page's code as one script, bundled once for a process. */
function script(): string {
  bundled ??= buildSync({ entryPoints: [path.join(HERE, "page/main.ts")], bundle: true, write: false, format: "iife", platform: "browser", target: "es2020", logLevel: "silent" }).outputFiles[0].text;
  return bundled;
}

const escaped = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/**
 * The page of a recording, as the text of an .html file. With `live`, the page of a live session (chunk
 * T4): it holds the recording so far and asks the server it came from for the steps that go beyond it.
 */
export function page(r: Recording, live?: LiveStart): string {
  const style = fs.readFileSync(path.join(HERE, "page/style.css"), "utf8");
  // Inside a script element only `</` and `<!--` end or change the data; every `<` is written as its escape.
  const data = JSON.stringify(r).replace(/</g, "\\u003c");
  const code = script().replace(/<\/script/g, "<\\/script");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trace of ${escaped(r.sources[r.program].name)}</title>
<style>
${style}</style>
</head>
<body>
<div id="page"></div>
<script type="application/json" id="recording">${data}</script>${live === undefined ? "" : `\n<script type="application/json" id="live">${JSON.stringify(live).replace(/</g, "\\u003c")}</script>`}
<script>
${code}</script>
</body>
</html>
`;
}
