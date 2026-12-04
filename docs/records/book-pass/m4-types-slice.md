# Milestone 4's types: the slice a harness decides

> **Status: ruled (§8)** — written 2026-12-04 by the review session;
> all eight asks ruled that day.
> It is the third output of the decision review for milestone 4's
> types. The first, `docs/records/book-pass/m4-types-seam.md`, names
> the function each form calls. The second,
> `docs/records/book-pass/m4-types-surface.md`, says what a value
> carries and what a type is. This one proposes which part of the
> types is built by the fourth of the harness-decided trials, and
> what must be ruled before it starts. Nothing here is built.
>
> **Reader**: the maintainer, who rules §6. Assumed known: the two
> records above and `docs/plans/harness-decided-trials.md` §8, the
> reports of the three trials run.
>
> **What it rests on**: the 653 cases due at milestone 4 in
> `next/corpus/cases.json`, and the seventeen programs under `tests/`
> that hold its 201 pins, read on 2026-12-04. Counts are from a
> script over those files. No experiment was run.

## 1. What the plan says of the fourth trial

The plan's table gives it "a slice of the standard language's types",
with "the acceptance stream's cases, after a decision review" as its
oracle. It is the first trial that builds something new. The three
before it each had an oracle that said "the same answer as before".
Here the oracle is the pins of the present tree's programs, and it
holds only where the decisions behind a pin are ruled.

## 2. The slice proposed

**The module's own types, with the members the programs use.** `Int`,
`Float`, `String`, `Bool`, `Object` and `Array`: what each shows as
text, its members, and `print`.

It is cut by program, because a pin is compared by its place among
the lines a program prints, so a program runs whole or not at all.

| Program | Pins | Needs beyond the forms built |
|---|---|---|
| `tests/logical.alg` | 19 | `print` |
| `tests/types.alg` | 12 | `print`, `+` on two texts |
| `tests/dot-access.alg` | 23 | `print`, members of a text and a number |
| `tests/objects.alg` | 10 | `print`, `keys`, an entry read by its name as a text |
| `tests/arrays.alg` | 32 | `print`, members of an array, and one each of `when`, `of` and `error` |

96 pins, every one classed *survives*. The first four programs, 64
pins, need no form that is not built. The fifth waits on
chunk N2c (matching in the standard language) and
chunk N2d (the standard language's forms that add a rule).

**Why this part.** Its decisions are ruled: one field `type`, a sign
is a method of its first operand's type, a missing method refuses,
`Int` and `Float` refuse each other. What is left is many small
members, each pinned by a line of a program. That is work a harness
decides well: the pin says whether a member is right.

**What is not in it**, and stays with the review session, each with
its rulings: `Type.define` and constructors, where the name of the
constructor is still open; interfaces, conformance and `~T`;
annotations and functions with types; function types and generics of
the program's own; matching. They hold the other 105 pins.

## 3. What must be ruled first

Five questions stand between the forms built and a program of §2
that runs as it is written. Each is an ask of §6.

**3.1 A program writes no `import standard`.** The programs write
`print(1 + 2)` and nothing above it. Today a text read as the
standard language must write `import standard` to name anything of
the module. Proposed: a text read as the standard language has the
names the standard module exports bound, as if it had imported each.
A name the text binds itself is the text's. `print`, `Int`, `Type`
and `none` are such names.

**3.2 `print` uses a capability the program does not declare.**
"An effect is the use of a capability", and the programs declare
none. Two ways:

- (a) The language declares it. A text read as the standard language
  is handed `output` as if it wrote `capability output`, and `print`
  writes to it. Whoever runs the text still decides whether `output`
  is granted. The programs run as written.
- (b) The program declares it. Every program that prints begins with
  `capability output`. All seventeen programs change, and the pins
  are then of changed programs.

Recommended: (a). The capability is still granted from outside, and
a text that must not print is run with `output` withheld.

**3.3 What a value shows.** `print(v)` writes the text the type's
method `shown` gives. Proposed: each of the six types gives what the
present tree prints for it, pin by pin: `3.5` for `7.0 / 2.0`,
`[1, 2, 3]`, `{x: 10, y: 20}`. A type with no `shown` refuses.

**3.4 A member read without a call.** `"hello".length` is read with
no brackets and `"hello".trim()` is called. The ruling on `member`
names two kinds: a field, which is an entry of the value, and a
method, given bound. A text has no entry `length`. Proposed: a type
may hold a third kind, a member computed from the value when it is
read. `member` looks for a field, then a computed member, then a
method.

**3.5 Equality across types.** The stand-in built in chunk N2b (the
standard language's forms that have no pattern) gives false for
`1 == "a"`, and the present tree gives true for `1 == 1.0`. Proposed:
`==` between two types is false, with no coercion, `Int` and `Float`
included. It matches the ruling that the two refuse each other under
`+`, without making a comparison a refusal. Whether a pin of the 201
rests on `1 == 1.0` was not checked; a search of `tests/` for the
plain spelling found none.

## 4. The trial, in outline

The amendment to `docs/plans/harness-decided-trials.md` is written
after §6 is ruled. Its shape:

- **Before the trial, by the review session**: the rulings of §3
  built (the names bound, `output` handed, `print`); and the oracle,
  a command that runs each program of §2 on the new kernel and
  prints how many pins hold. It starts near 0 of 96.
- **The trial's first chunk changes no source**: a census of the
  members of the six types in the present tree, each with the pin or
  test that holds it, reviewed like a chunk. Trial C's measure was
  its most useful output, and this is the same move.
- **Then one pull request for each program**, the smallest first.
  Each says the pins before and after.
- **The boundary**: a new file for the six types beside
  `next/ext/standard/lib/standard.alg`, and its test files. The notation
  itself stays outside: a changed grammar is a changed language.
- **From trial C's report**: test files are in the boundary; the
  orchestrating session works in a worktree of its own; a mend of
  comments only gets one cheap read.
- **Steps are recorded, not gated.** Every sign is a call and a
  lookup until B-208 (specialization and partial evaluation made
  one) opens them. Each program's steps are set beside its
  Allegretto equivalent where one exists.

## 5. Two things to know

**The order with B-208.** `docs/plans/book-pass.md` §11.1 puts
B-208 (specialization and partial evaluation made one) before the
types in milestone 4. The slice does not need it to print the right
lines; it needs it to be quick. Proposed: the trial does not wait.
The proposal for B-208 is the review session's next record, and its
rulings are sought while the trial is prepared.

**The 452 tests.** Milestone 4 holds 452 cases that are tests of the
present suite, not pins. The acceptance stream restates each as a
program. Those it has restated for the six types can join the
oracle; the review session asks it which exist, through a pull
request's section for the other stream.

## 6. Asks

1. **The slice** (§2): the six types of the module, their members
   and `print`, cut as the five programs.
2. **A text read as the standard language has the module's exported
   names bound** (§3.1).
3. **`print` and the capability** (§3.2): (a) the language hands
   `output`, recommended, or (b) every program declares it.
4. **What a value shows** (§3.3): as the present tree prints it, by
   a method `shown` of the type.
5. **A member computed when read** (§3.4), as a third kind beside a
   field and a method.
6. **`==` between two types is false** (§3.5), with no coercion.
7. **The trial does not wait for B-208** (§5).
8. **The outline of §4**, as what the amendment is written from.

## 7. Terms introduced

- **computed member**: a member of a type that is read with no call
  and worked out from the value each time, as `length` of a text.

## 8. Rulings

The maintainer, 2026-12-04, in the review session's conversation.

1. **The slice: agreed.**
2. **The names bound, and** 3. **`print` and the capability: as
   recommended**, (a) for ask 3. The maintainer's reason and its
   limit: the standard language should be easy to take up with no
   lines a program must write first, and that is one configuration,
   common but not the only one. Other configurations are to be
   allowed: ones that hand a text other modules and capabilities by
   default, and one that hands none, where a text declares all it
   uses. Not pressing now. So what a text is handed is written as a
   thing whoever begins the reading says, not as a rule of the
   language.
4. **What a value shows: agreed.**
5. **A member computed when read: confirmed.**
6. **`==` between two types is false where no coercion is present.**
   Coercion for such cases is wanted. The review session's reading:
   the trial builds no coercion, so `1 == 1.0` is false in it; a
   coercion, when one is added, is the left operand's method, as
   ruled for the signs (`docs/records/book-pass/m4-types-surface.md`
   §10, second round), and may then make it true.
7. **The trial does not wait for B-208 (specialization and partial
   evaluation made one): approved.**
8. **The outline of §4: confirmed.**

The term *computed member* is ratified.
