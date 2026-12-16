// The split of the new tree's tests into shares (next/tools/test-shard.ts).

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { readTimes, shareArgument, shares, testFiles, weights } from "./test-shard.js";

test("the files shared out are the files npm run test:next runs: every file under next/ named *.test.ts", () => {
  const files = testFiles();
  const pattern = /"test:next": "node --import \.\/next\/tools\/ts-run\.mjs --test \\"(.*)\\""/.exec(fs.readFileSync("package.json", "utf8"));
  assert.ok(pattern !== null, "package.json's test:next runs node --test over one pattern");
  assert.equal(pattern[1], "next/**/*.test.ts");
  const named = fs.globSync(pattern[1]).map((f) => f.split("\\").join("/")).sort();
  assert.deepEqual(files, named);
  assert.ok(files.includes("next/tools/test-shard.test.ts"));
});

test("every file is in exactly one share, for any number of shares, with the measure there is and with none", () => {
  const files = testFiles();
  for (const times of [readTimes(), {}]) {
    for (const n of [1, 2, 3, 4, 5, 8, files.length + 3]) {
      const dealt = shares(files, times, n);
      assert.equal(dealt.length, n);
      assert.deepEqual(dealt.flat().sort(), files, `${n} shares`);
    }
  }
});

test("the heaviest files go to different shares, and a file with no measure counts as the median", () => {
  const files = ["a", "b", "c", "d", "e", "f"];
  const times = { a: 100, b: 90, c: 10, d: 10, e: 5 };
  assert.equal(weights(files, times).get("f"), 10);
  const dealt = shares(files, times, 2);
  assert.deepEqual(dealt, [["a", "d", "e"], ["b", "c", "f"]]);
  const seconds = dealt.map((s) => s.reduce((n, f) => n + weights(files, times).get(f)!, 0));
  assert.deepEqual(seconds, [115, 110]);
  // With no measure at all each file counts the same, and the shares differ by one file at most.
  assert.deepEqual(shares(files, {}, 4).map((s) => s.length).sort(), [1, 1, 2, 2]);
});

test("the shares are the same each time they are worked out", () => {
  const files = testFiles();
  assert.deepEqual(shares(files, readTimes(), 4), shares([...files].reverse(), readTimes(), 4));
});

test("the argument <i>/<n> names a share from 1 to n, and nothing else is read as one", () => {
  assert.deepEqual(shareArgument("2/4"), { share: 2, of: 4 });
  assert.deepEqual(shareArgument("1/1"), { share: 1, of: 1 });
  for (const bad of ["0/4", "5/4", "2", "2/", "/4", "a/b", "2/4/1", "-1/4"]) assert.equal(shareArgument(bad), undefined, bad);
  assert.throws(() => shares(["a"], {}, 0), /no count/);
});
