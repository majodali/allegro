# A text read once — the lines many programs share

> **Status: proposed** — 2026-12-16, at the maintainer's request, for a
> ruling before anything is built. Asks in §7.

The gate's time is spent reading text through the engine. This note
proposes that lines many programs share are read once for a process,
and sets beside it the wider way that was considered and is not
recommended. Read §1 for the outcome, §2 for the measurements, §3 and
§4 for the two ways, §5 for what the first leaves out, §6 for the
risks.

## 1. The outcome wanted

A test file that runs many programs with the same lines at their head
pays for reading those lines once. No program means anything else, and
no test condition changes.

## 2. What was measured, 2026-12-16

All on the default kernel, at the tree as merged that day.

1. **A line costs thousands of steps to read.** Measured by adding
   eight lines of one kind to a program of the standard language:

   | Line | Steps |
   |---|---|
   | a comment | 100 |
   | `x = 1` | 13,600 |
   | `x = 1 + 2` | 19,800 |
   | `f(a, b) => a` | 24,700 |
   | `f(a: Int, b: Int): Int => a + b` | 43,400 |
   | `f(a, b) => a`, read as Allegretto | 18,300 |

   The cost goes with the line and not with its bytes: a name of 34
   bytes costs what a name of one does.
2. **Most of it is the reading.** Counted by the function applied, for
   the typed line above: the engine and the grammar's own functions
   are 87 parts in a hundred of the calls, and the function that gives
   the tree its meaning (`meaning.alg`) 11.
3. **Programs of one test file share their head.** For each program a
   test file runs, the bytes it has in common, from its first byte,
   with the program run before it:

   | Test file | Programs | Bytes read | Shared with the one before |
   |---|---|---|---|
   | `next/ext/standard/specialized.test.ts` | 110 | 98,171 | 95% |
   | `next/ext/standard/entries.test.ts` | 51 | 20,291 | 83% |
   | `next/ext/standard/specialization-case.test.ts` | 89 | 24,585 | 43% (81% with any earlier one) |
   | `next/ext/standard/types.test.ts` | 163 | 43,893 | 17% |
   | `next/ext/use.test.ts` | 47 | 5,878 | 20% |

   The first three take 897 seconds of the 1,887 the 59 test files take
   run one at a time.
4. **The lines a text is handed are already read once.** A loading may
   hand a text lines it does not write (`given.handed`,
   `next/ext/lib/loader.alg`, "What a text is handed"). The host reads
   them once for a kernel and keeps the tree (`handedTree`,
   `next/ext/run.ts`): 196,260 steps the first time, 62,270 after.
   They are read as Allegretto, whatever the text is read as.

## 3. The way recommended: lines handed in the text's own language

A loading may hand two blocks of lines where it hands one: the lines
read as Allegretto, as now, and lines read as the language the text is
read as. Each is read once for a kernel and its tree kept, by the text
of the lines and, for the second, by the language. `handed_to` puts
the second block's headers and items before the text's as it puts the
first's.

A test file then hands its shared definitions and writes in each
program only what is its own. `specialized.test.ts` hands its 30 lines
and each of its 110 programs reads two or three.

What it needs:

1. `next/ext/lib/loader.alg`: a function that reads lines in a language
   kept and gives their tree, as `own_read` does for Allegretto; and
   `given.handed` as two trees.
2. `next/ext/run.ts`: the second block kept as the first is, and one
   more parameter of `runFile`.
3. The test files of §2.3, first three rows: the shared lines moved
   from each program's text to the block handed. Each test's
   conditions stay as written.

What is expected, from §2.2 and §2.3: the three files take about a
quarter of what they take now, near 650 seconds less. That is a
reckoning and not a measure: the first file moved will show it.

## 4. The way not recommended: the engine keeps what it read of a shared beginning

The engine remembers, for each rule kept at each position, what the
rule gave there (`rows`, `next/ext/lib/engine.alg`). Two texts with
the same first bytes could share those rows: a row made for one text
holds for the other where nothing it read lies past the bytes they
share.

It would serve every repeated beginning with no change to a test. It
is not recommended, for one reason. A row does not say how far it
looked. The terminals are functions the grammar supplies (`match`,
`step`, the function for space, the terminals of
`next/ext/lib/offside.alg`); each is handed the whole text and says
how many bytes it read, not how many it looked at. A line's end
depends on the column of the line after it, and a terminal that fails
says nothing at all. So every terminal of every grammar would have to
report how far it looked, read or not, before one row could be shared
soundly. That changes the engine's contract with a grammar, the
experiments of `docs/plans/knowledge.md` §6.20, and every test that
holds a count of steps.

## 5. What the way recommended leaves out

1. **Programs that share nothing.** `types.test.ts` and `use.test.ts`
   run programs with little in common. They gain nothing.
2. **The cost of a line.** A line still costs what §2.1 says. That is
   the subject of `docs/plans/knowledge.md` §6.20, and of a faster
   kernel.
3. **The meaning of the lines handed.** The tree is kept, and the
   function that gives it meaning runs at each loading: the 11 parts
   in a hundred of §2.2.

## 6. Risks

1. **Lines handed are not lines written.** A finding in a line handed
   has no place in the program's text. Today's handed lines are the
   same.
2. **A count of steps moves.** A test that holds the steps of a
   loading, and hands lines it wrote before, holds a smaller number.
   The tests of `specialized.test.ts` measure a difference between two
   runs of one program, which does not move; each is to be seen to
   hold.
3. **A name bound twice.** A text that binds a name its handed lines
   bind has its own (`handed_to`). A test that relied on a definition
   written after another of the same name would mean something else.
   None of the three files does; the move checks each.

## 7. Asks

1. Is the way of §3 the one to build, and §4 left?
2. Is the block handed in the text's language a second block beside
   the first, as §3 says, or do the two become one block that says
   what each line is read as?
3. Is `specialized.test.ts` moved first, its saving measured, and the
   other two files moved only if it shows?
