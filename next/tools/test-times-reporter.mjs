// A reporter for `node --test` that writes how long each test file took
// (B-196 (the rebuild's acceptance side)): the data the split of
// `npm run test:next` over parallel jobs is balanced by
// (next/tools/test-shard.ts). Run it over the whole of the new tree's
// tests and keep what it writes:
//
//   node --import tsx --test --test-reporter=./next/tools/test-times-reporter.mjs \
//     --test-reporter-destination=next/tools/test-times.json "next/**/*.test.ts"
//
// It writes one JSON object: for each test file, by its path from the
// repository's root, the seconds its tests took, as the sum of the file's
// outermost tests. It writes nothing else, so a failing test is not shown:
// run the tests with the usual reporter to see one.

import * as path from "node:path";

export default async function* timesReporter(source) {
  const seconds = new Map();
  for await (const event of source) {
    if (event.type !== "test:pass" && event.type !== "test:fail") continue;
    const { file, nesting, details } = event.data;
    if (file === undefined || nesting !== 0 || details?.type === "suite") continue;
    const name = path.relative(process.cwd(), file).split(path.sep).join("/");
    seconds.set(name, (seconds.get(name) ?? 0) + (details?.duration_ms ?? 0) / 1000);
  }
  const sorted = [...seconds.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  yield `${JSON.stringify(Object.fromEntries(sorted.map(([f, s]) => [f, Math.round(s * 10) / 10])), null, 2)}\n`;
}
