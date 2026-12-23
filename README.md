# Allegro

**Verified code at AI velocity.**

Allegro is a programmable language platform where every claim about
your code resolves to a proof strength you can see — and where humans
and AI agents ship through the same verifying kernel.

Everything it does differently is a composition of three moves:

1. **Everything is a value under one engine.** Code, types, grammars,
   proofs, and effects are ordinary values; partial evaluation is the
   only engine. Type checking, proof discharge, and optimization are
   the same evaluation, run as far as the available facts allow.
2. **Every claim carries a visible strength.** No claim is a bare yes
   or no: each resolves to a tier. A refinement, contract, law, or
   effect declaration lands on *proven, enumerated, sampled, witnessed,
   admitted,* or *pending*. The escape hatches are legal and loud, and the
   verdict's assumption ledger shows exactly what every proof rests on.
3. **Every participant goes through the same kernel.** A human, an
   LLM, a tool — same obligations, same protocol, same verification,
   with authorship recorded per discharged proof.

## Quick start

Requires Node.js 22 or later.

```bash
git clone https://github.com/majodali/allegro
cd allegro
npm install

npm run allegro -- run next/corpus/allegretto/m3/arithmetic.alg   # run a text
npm run test:next                                                 # the tests
```

The implementation is being rebuilt on a smaller kernel. The tree
holds that kernel and Allegretto, the base notation; the standard
language is being built on it. The earlier implementation ran the
program below and the demos. It is at the tag `present-tree`.

A taste — claims are part of the program, and breaking one halts the
build with a concrete counterexample:

```allegro
use contracts

PositiveInt = Int & _ > 0

// both checks discharge statically
double_pos(x: PositiveInt): PositiveInt =>
  requires x > 0
  ensures _ > 0
  x + x

theorem doubles: double_pos(PositiveInt(3)) == 6
```

## Guided tour

- **[Getting started](docs/book/getting-started.md)** — install to first
  verified program.
- **The demos** (`demos/` at the tag `present-tree`) — proof
  discharge, counterexamples, effects refusal and laws; units of
  measure as a pure Allegro library; a project plan the kernel checks
  and searches. Their programs are kept, with the lines they print,
  under [`next/corpus/programs/demos/`](next/corpus/programs/demos/).
- **[allegrolang.org](https://allegrolang.org)** — live sandbox: every
  example editable and runnable in the browser.
- **[Proving in Allegro](docs/book/proving-in-allegro.md)** — the proving
  guide (also the LLM prover's system primer).
- **[Vision](docs/book/vision.md)** and **[design docs](docs/book/)** —
  why it's built this way.

## Status, honestly

Allegro is a research-stage platform: one implementation, an
interpreter, APIs still moving. Static discharge is best-effort by
design — what partial evaluation cannot fold becomes a runtime check
or a pending obligation, visibly, never silently. Effect labels are
module-granular; termination checking recognizes structural patterns
and declared `decreases` metrics. No performance claims. What we do
claim, with runnable receipts, is in [docs/messaging.md](docs/messaging.md).

## License

[CC0 1.0 Universal](LICENSE) — public domain dedication.
