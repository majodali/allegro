# Getting started with Allegro

Allegro is a research-stage language platform where every claim about
your code resolves to a proof strength you can see. This guide gets
you from clone to a running program.

## Prerequisites

Node.js 22 or later.

```bash
git clone https://github.com/majodali/allegro
cd allegro
npm install
npm run build:next        # once: the records the commands start from (about 3 minutes)
```

## Run something

Save this as `first.alg`:

```allegro
print("Hello, Allegro!")

factorial(n) => if n == 0 then 1 else n * factorial(n - 1)
print(factorial(5))                   // 120
```

```bash
npm run allegro -- run first.alg      # runs the text
npm run allegro -- check first.alg    # one line for the module: the weakest
                                      #   strength among its claims
npm run allegro -- test first.alg     # the phases `test`
npm run test:next                     # the tests of the tree
```

A typed function runs the same way:

```allegro
double(x: Int): Int => x + x
print(double(7))                      // 14
```

## What runs today

The implementation is being rebuilt on a smaller kernel. The tree
holds the kernel, the base notation Allegretto, and the first parts
of the standard language: functions, the types, `print`. Refinements,
contracts, theorems, effects, laws and the prover loop are being
built on it in the order of `docs/plans/rebuild.md` §5. The
[language reference](language-reference.md) and
[Proving in Allegro](proving-in-allegro.md) describe the language
those milestones deliver.

The programs the language is held to, with the lines each prints,
are under `next/corpus/programs/`.
