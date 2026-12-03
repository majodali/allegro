// Tests of the harness of the reference definitions, and of every
// definition written.
//
// Whose: the kernel stream (lane R). Chunk T0 of
// docs/plans/reference-definitions-trial.md; outside the trial's boundary.
//
// The harness is tested on primitives made for the test, so that each
// thing it checks is shown to fail where it should, whatever definitions
// are written. The last test is the one the trial moves: every definition
// written agrees with its primitive on the suite's sample of lists.

import { test } from "node:test";
import assert from "node:assert/strict";
import { KERNEL_VARIANTS } from "../kernel/create.js";
import { Refusal, type PrimitiveDeclaration } from "../kernel/interface.js";
import { shipped } from "./index.js";
import { argumentLists, checked, definitionOf, hostGives, readDefinitions, sampleOf, same, score, type Arg, BUDGET, DIR, SAMPLE, budgetOf, machineOnly, MACHINE_ONLY_FROM, STEPS_A_BYTE } from "./reference.js";

type Pure = Extract<PrimitiveDeclaration, { purity: "pure" }>;

const bits = (bytes: number[], length = bytes.length * 8): Arg => ({ bytes: Uint8Array.from(bytes), bits: length });

/** A primitive made for the test: the first bit of a value, refused for a value with none and for what is not bits. */
const FIRST: Pure = {
  purity: "pure",
  hash: `sha256:${"0".repeat(64)}`,
  name: "fixture.first",
  arity: 1,
  run: (a, c) => {
    if (c.kind(a[0]) !== "bits" || c.bitsOf(a[0]).bitLength === 0) throw new Refusal("fixture.first takes at least one bit");
    // The kernel holds bits as a whole number in the bytes: the first bit is the highest one used.
    const b = c.bitsOf(a[0]);
    return c.bits(Uint8Array.of((b.bytes[0] >> ((b.bitLength - 1) % 8)) & 1), 1);
  },
};
const LISTS: Arg[][] = [[bits([0x80])], [bits([0x00])], [bits([0x7f, 0xff])], [bits([0x01], 1)], [bits([0x02, 0x00], 10)], [bits([])], [{ structure: true }]];
const none = (): undefined => undefined;

test("a definition that gives what the host gives, and refuses where it refuses, agrees", () => {
  const c = checked(FIRST, "export definition(x) => bits.slice(x, 0, 1)\n", LISTS, none);
  assert.deepEqual(c.findings, []);
  assert.ok(c.agrees);
  assert.equal(c.lists, LISTS.length);
});

test("a definition that gives other bits does not agree, and the finding names the kernel, the arguments and both answers", () => {
  const c = checked(FIRST, "export definition(x) => bits.slice(x, 1, 1)\n", LISTS, none);
  assert.ok(!c.agrees);
  // Both kernels are checked: a finding for each.
  for (const variant of KERNEL_VARIANTS) assert.ok(c.findings.some((f) => f.startsWith(`on the ${variant} kernel, for (8:80): the host gives 1:01, the definition 1:00`)), c.findings.join("\n"));
});

test("a definition that gives bits where the host refuses, or refuses where the host gives bits, does not agree", () => {
  const gives = checked(FIRST, "export definition(x) => if count([x]) == 1 then true else false\n", LISTS, none);
  assert.ok(gives.findings.some((f) => f.includes("for (0:): the host gives a refusal, the definition 1:01")), gives.findings.join("\n"));
  const refuses = checked(FIRST, "export definition(x) => bits.slice(x, 0, 9)\n", [[bits([0x80])]], none);
  assert.ok(refuses.findings.some((f) => f.includes("the host gives 1:01, the definition a refusal")), refuses.findings.join("\n"));
});

test("a definition that gives bits of another length, or what is not bits, does not agree", () => {
  const longer = checked(FIRST, "export definition(x) => bits.slice(x, 0, 2)\n", [[bits([0x80])]], none);
  assert.ok(longer.findings.some((f) => f.includes("the host gives 1:01, the definition 2:02")), longer.findings.join("\n"));
  const structure = checked(FIRST, "export definition(x) => [x]\n", [[bits([0x80])]], none);
  assert.ok(structure.findings.some((f) => f.includes("the definition a value of kind structure")), structure.findings.join("\n"));
});

test("a definition that uses a shipped primitive is refused before it is run, by name; so is one whose import does", () => {
  const plus = checked(FIRST, "export definition(x) => bits.slice(x, 0 + 0, 1)\n", LISTS, none);
  assert.deepEqual(plus.findings, ["a definition uses kernel primitives and other definitions only, and this one uses int.add"]);
  assert.equal(plus.lists, 0);
  const helper = (file: string): string | undefined => (file === `${DIR}/helper.alg` ? "export one(x) => bits.slice(x, 0, 2 - 1)\n" : undefined);
  const through = checked(FIRST, "import helper\nexport definition(x) => helper.one(x)\n", LISTS, helper);
  assert.deepEqual(through.findings, ["a definition uses kernel primitives and other definitions only, and this one uses int.sub"]);
});

test("a definition may import another text of its directory that uses no shipped primitive", () => {
  const helper = (file: string): string | undefined => (file === `${DIR}/helper.alg` ? "export one(x) => bits.slice(x, 0, 1)\n" : undefined);
  assert.ok(checked(FIRST, "import helper\nexport definition(x) => helper.one(x)\n", LISTS, helper).agrees);
});

test("a definition that does not end in its budget does not agree", () => {
  const c = checked(FIRST, "loop(x) => loop(x)\nexport definition(x) => loop(x)\n", [[bits([0x80])]], none);
  assert.ok(c.findings.some((f) => f.includes(`the definition no answer in ${BUDGET} steps`)), c.findings.join("\n"));
});

test("a text that is not read, and a module with no function named definition, do not agree", () => {
  const unread = checked(FIRST, "export definition(x) => (\n", LISTS, none);
  assert.ok(!unread.agrees && unread.findings[0].startsWith("the text is refused: "), unread.findings.join("\n"));
  const unnamed = checked(FIRST, "export other(x) => bits.slice(x, 0, 1)\n", LISTS, none);
  assert.ok(unnamed.findings.some((f) => f.includes("exports no function named definition")), unnamed.findings.join("\n"));
  const notFunction = checked(FIRST, "export definition = true\n", LISTS, none);
  assert.ok(notFunction.findings.some((f) => f.includes("exports no function named definition")), notFunction.findings.join("\n"));
});

test("when many lists differ, a few are shown and the rest counted", () => {
  const many: Arg[][] = Array.from({ length: 9 }, (_, i) => [bits([0x80 | i])]);
  const c = checked(FIRST, "export definition(x) => bits.slice(x, 1, 1)\n", many, none, 2);
  for (const variant of KERNEL_VARIANTS) {
    assert.equal(c.findings.filter((f) => f.startsWith(`on the ${variant} kernel, for (`)).length, 2);
    assert.ok(c.findings.includes(`on the ${variant} kernel, 7 more list(s) differ`), c.findings.join("\n"));
  }
});

test("host code that faults gives neither an answer nor a refusal: a definition that refuses there does not agree", () => {
  const faulty: Pure = { ...FIRST, name: "fixture.faulty", run: () => { throw new Error("the host code is wrong"); } };
  for (const variant of KERNEL_VARIANTS) {
    const g = hostGives(variant, faulty, [bits([0x80])]);
    assert.equal(g.kind, "other");
    assert.match(g.kind === "other" ? g.what : "", /^a fault \(/);
  }
  const c = checked(faulty, "export definition(x) => bits.slice(x, 0, 99)\n", [[bits([0x80])]], none);
  assert.ok(!c.agrees);
  assert.ok(c.findings.some((f) => f.includes("the host gives a fault (") && f.includes("the definition a refusal")), c.findings.join("\n"));
});

test("two answers are the same where both are a refusal or both the same bits, and in no other case", () => {
  const b = (bytes: number[], n: number) => ({ kind: "bits" as const, bytes: Uint8Array.from(bytes), bits: n });
  assert.ok(same({ kind: "refused" }, { kind: "refused" }));
  assert.ok(same(b([0x80], 1), b([0x80], 1)));
  assert.ok(!same(b([0x80], 1), b([0x80], 2)));
  assert.ok(!same(b([0x80], 8), b([0x81], 8)));
  assert.ok(!same(b([0x80], 1), { kind: "refused" }));
  assert.ok(!same({ kind: "limit" }, { kind: "limit" }));
  assert.ok(!same({ kind: "other", what: "x" }, { kind: "other", what: "x" }));
});

test("every shipped primitive has argument lists: the same at every call, of its arity, and each answered by the host with bits or a refusal on both kernels", () => {
  for (const p of shipped) {
    const lists = argumentLists(p.name);
    assert.deepEqual(argumentLists(p.name), lists, `${p.name}: the lists change from call to call`);
    assert.ok(lists.length >= 40, `${p.name} has ${lists.length} lists`);
    let [gave, refused] = [0, 0];
    for (const l of lists) {
      assert.equal(l.length, p.arity, `${p.name}: a list of ${l.length} argument(s)`);
      const [m, r] = [hostGives("machine", p, l), hostGives("reference", p, l)];
      assert.ok(m.kind === "bits" || m.kind === "refused", `${p.name}: the host gives ${m.kind}`);
      assert.ok(same(m, r), `${p.name}: the two kernels differ on the host's own answer`);
      if (m.kind === "bits") gave++;
      else refused++;
    }
    // Both are in every primitive's lists: what it answers, and what it refuses.
    assert.ok(gave >= 20 && refused >= 2, `${p.name}: ${gave} answered, ${refused} refused`);
  }
});

test("the suite's sample holds every list the host refuses, and some of the rest", () => {
  for (const p of shipped) {
    const lists = argumentLists(p.name);
    const sample = sampleOf(p, lists);
    const refused = lists.filter((l) => hostGives("machine", p, l).kind === "refused");
    for (const l of refused) assert.ok(sample.includes(l), `${p.name}: a refused list is not in the sample`);
    assert.equal(sample.length, refused.length + SAMPLE, p.name);
  }
});

test("only a text of the definitions' directory is read", () => {
  assert.equal(readDefinitions("next/prims/index.ts"), undefined);
  assert.equal(readDefinitions(`${DIR}/../index.ts`), undefined);
  assert.equal(readDefinitions(`${DIR}/README.md`), undefined);
  assert.equal(readDefinitions(`${DIR}/there-is-no-such.alg`), undefined);
  assert.equal(readDefinitions("next/ext/lib/engine.alg"), undefined);
});

// ---- The definitions written. This is the test the trial moves.

test("every reference definition written agrees with its primitive on the suite's sample of lists, on both kernels", (t) => {
  const s = score(false);
  t.diagnostic(`reference definitions: ${s.agree.length} of ${s.total} agree on the sample · ${s.defined.length} written`);
  assert.deepEqual(s.findings, {});
  assert.deepEqual(s.agree, s.defined);
  assert.equal(s.total, 30);
  for (const name of s.defined) assert.ok(definitionOf(name) !== undefined);
});

// ---- A budget that grows with the list, and what the reference kernel does not see ----
// Ruled 2026-12-03 (docs/plans/harness-decided-trials.md section 8).

/** A list whose one argument has the bytes from which a list is checked on the machine kernel only. */
const WIDE: Arg[] = [bits(Array.from({ length: MACHINE_ONLY_FROM }, () => 0x80))];

test("a list's budget is never under the fewest steps, and grows with its bytes", () => {
  assert.equal(budgetOf([bits([0x80])]), BUDGET);
  assert.equal(budgetOf([{ structure: true }]), BUDGET);
  assert.equal(budgetOf(WIDE), STEPS_A_BYTE * MACHINE_ONLY_FROM);
  assert.ok(budgetOf(WIDE) > BUDGET);
  // Every argument's bytes count, and twice the bytes are given twice the steps.
  assert.equal(budgetOf([...WIDE, ...WIDE]), 2 * budgetOf(WIDE));
});

test("a list with so many bytes is checked on the machine kernel only, and counted as not seen by the reference kernel", () => {
  assert.ok(machineOnly(WIDE) && !machineOnly(LISTS[0]));
  assert.ok(machineOnly([bits([0x80]), ...WIDE]), "whichever argument holds the bytes");
  const agreeing = checked(FIRST, "export definition(x) => bits.slice(x, 0, 1)\n", [...LISTS, WIDE], none);
  assert.ok(agreeing.agrees, agreeing.findings.join("\n"));
  assert.equal(agreeing.lists, LISTS.length + 1);
  assert.equal(agreeing.unseen, 1);
  assert.equal(checked(FIRST, "export definition(x) => bits.slice(x, 0, 1)\n", LISTS, none).unseen, 0);
  // A definition wrong on that list alone is found, on the machine kernel and not on the other.
  const wrong = checked(FIRST, `export definition(x) => if bits.length(x) == ${MACHINE_ONLY_FROM * 8} then bits.slice(x, 1, 1) else bits.slice(x, 0, 1)\n`, [...LISTS, WIDE], none);
  assert.ok(!wrong.agrees);
  assert.ok(wrong.findings.every((f) => f.startsWith("on the machine kernel")), wrong.findings.join("\n"));
  // The suite's sample holds none, so its score sees every list on both kernels.
  assert.ok(!sampleOf(FIRST, [...LISTS, WIDE]).includes(WIDE));
});

