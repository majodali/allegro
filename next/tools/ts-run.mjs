// Runs the tree's TypeScript in Node with its types taken off and nothing else changed.
//
//   node --import ./next/tools/ts-run.mjs --test next/kernel/kernel.test.ts
//
// Whose: the kernel stream (lane R). `tsx` does the same and more: it asks esbuild to keep the name of every
// function, which wraps each function written in a call that names it, made again each time a closure is
// made. Profiled on 2026-12-16 that wrapper took 6 to 7 parts in a hundred of the time of the test files
// (three files of next/ext, by `--cpu-prof`). Nothing here renames an identifier, so a function's name is
// its own without the wrapper.
import { registerHooks } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

// A fault is told by the line of the text as written.
process.setSourceMapsEnabled(true);

registerHooks({
  // A text of the tree imports `./x.js` and means `./x.ts`, as the compiler reads it.
  resolve(specifier, context, nextResolve) {
    const local = specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("file:");
    if (local && specifier.endsWith(".js") && context.parentURL?.startsWith("file:")) {
      const ts = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
      if (existsSync(fileURLToPath(ts))) return { url: ts.href, format: "module", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith("file:") || !url.endsWith(".ts")) return nextLoad(url, context);
    const file = fileURLToPath(url);
    const { code } = transformSync(readFileSync(file, "utf8"), { loader: "ts", format: "esm", target: "node22", sourcemap: "inline", sourcefile: file });
    return { format: "module", source: code, shortCircuit: true };
  },
});
