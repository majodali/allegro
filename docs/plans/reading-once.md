# A text read once — the lines many programs share

> **Status: ruled** — 2026-12-16. The maintainer ruled the three asks
> of §7: the way of §3 is built, a terminal says how far it looked
> with silence taken as the end of the text, and the build goes in the
> order of §7.3, each step merged on green.
>
> **Built** — 2026-12-17, all four steps. The host holds, for a
> language, the reading of the first text loaded under each file name
> (eight at most), and a later text of that name is read after it.
> `next/ext/standard/specialized.test.ts` takes 107 s, from 580 s to
> 706 s before, with every answer it checks unchanged.

The gate's time is spent reading text through the engine. This note
proposes that the engine keeps what it read of a text and reads a
second text with the same beginning from where the two part, and sets
beside it the narrower way first recommended. Read §1 for the outcome, §2 for the measurements, §3 and
§4 for the two ways, §5 for what both leave out, §6 for the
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
5. **The engine can keep the lines of a shared beginning.** Tried on
   the branch `claude/reach-measured`, which is an experiment and not
   for merge. Each result of the engine carries, beside `far`, the
   farthest byte it looked at (`seen`). The rule of a line is kept by
   position. A second reading is handed the first, and takes a kept
   line where the line looked at nothing past the bytes the two texts
   share. Measured on a text of 30 lines of Allegretto
   (`next/ext/lib/class.alg`, 909 bytes) and two lines after them,
   then the same 30 lines and two other lines:

   | | Steps of the reading |
   |---|---|
   | The second text read alone, main | 578,669 |
   | The second text read alone, with `seen` carried | 598,268 |
   | The second text read after the first | 128,468 |
   | A third text read after the second | 108,002 |

   The trees of the second text read alone and read after the first
   are the same, compared entry by entry as written out. Carrying
   `seen` costs 3 steps in a hundred, and 8 megabytes more held for a
   reading that holds 69. Reading after the first saves 79 steps in a
   hundred.

   Three things the experiment found, each of which the design of §3
   answers:

   1. **The engine keeps almost nothing today.** A rule is kept only
      where two alternatives can both begin with it and its reading
      touches no state. Allegretto's grammar keeps no rule at all, so
      there are no rows to share. The experiment keeps the rule
      `line` by name, and uses a kept line only where the state it is
      asked in is the state the grammar begins with.
   2. **How far a terminal looked cannot be reckoned from what it
      read.** The terminals of `next/ext/lib/offside.alg` look past
      blank lines to the next line that has something on it, and say
      nothing of it; one that fails has looked as far as one that
      reads. The experiment takes every terminal to look as far as the
      first byte of the next line that is not a space. That is wrong
      for a line followed by a comment, and stands only as a measure
      of the cost.
   3. **A reading kept holds the one before it.** Each kept context
      holds the context it was read after. A row of 110 programs would
      hold all of them.

## 3. The way recommended: the engine reads a text after another

A reading may be handed a reading made before, of another text in the
same grammar. Where the two texts begin with the same bytes, the
engine takes from the earlier reading what it kept there, and reads
from where they part. A kept result is taken only where nothing it
looked at lies past the bytes shared, so the second reading gives what
reading the text alone gives. No program and no test changes: the
saving comes to every caller that reads texts with a common
beginning, and to a text read again after a change to its end.

What it needs, each from a finding of §2.5:

1. **Each result says how far it looked.** `seen` beside `far`,
   through every form of `next/ext/lib/engine.alg`, as the experiment
   has it.
2. **Each terminal says how far it looked, read or not.** The
   terminals that `next/ext/lib/grammar.alg` makes (`lit`, `run`,
   `many`, `one`, `until`, `end`) know it from what they are. A
   terminal a grammar writes itself (`term`, `stepper`) says it in
   what it gives; one that does not say is taken to have looked to the
   end of the text, so nothing after it is kept. The default is sound
   and costs only the saving. A test runs each terminal on a text cut
   where it says it looked and holds that it gives the same.
3. **A rule whose reading touches state is kept for the state the
   grammar begins with.** That is the rule of a line at the top of a
   text, which is where the shared lines are. Asked in another state
   it is read as now.
4. **The host holds one earlier reading for a language, and it holds
   no other.** `next/ext/run.ts` keeps, beside each language kept, the
   reading of the first text read in it, and hands it to each later
   reading. A reading is never read after one that was itself read
   after another, so nothing accumulates.
5. **A place names its source.** A kept result holds the places of its
   tree, with the name of the source it was read from. A kept result
   is taken only where the two sources have one name, or the place is
   made when the tree is taken and not when it is read. Which, is for
   the build to settle with a test.

What is expected: the saving of §4, without moving a line of a test,
and for every file of §2.3 in the measure of what it shares. The 79
in a hundred of §2.5 is for Allegretto; the standard language spends
more of a line on reading (§2.2), so no less is expected there. That
is a reckoning: the first test file run will show it.

## 4. The narrower way: lines handed in the text's own language

A loading may hand two blocks of lines where it hands one: the lines
read as Allegretto, as now, and lines read as the language the text is
read as. Each is read once for a kernel and its tree kept.
`handed_to` puts the second block's headers and items before the
text's as it puts the first's. A test file then hands its shared
definitions and writes in each program only what is its own.

It needs a function in `next/ext/lib/loader.alg` that reads lines in a
language kept, one more parameter of `runFile` (`next/ext/run.ts`),
and the shared lines of three test files moved from each program's
text to the block handed.

It is sound by what it is: nothing is shared but what the caller
names. It was recommended first because it changes nothing in the
engine. It is not recommended now, for three reasons. It saves only
where a caller is rewritten to name what it shares. A line handed is
not a line of the program: a finding in it has no place in the text,
and a name the text binds again means the text's. And it leaves the
engine reading every text from its first byte, which a platform that
reads a text again after each change will not want.

## 5. What both ways leave out

1. **Programs that share nothing.** `types.test.ts` and `use.test.ts`
   run programs with little in common. They gain little.
2. **The cost of a line.** A line still costs what §2.1 says. That is
   the subject of `docs/plans/knowledge.md` §6.20, and of a faster
   kernel.
3. **What follows the reading.** The tree is kept, and what a
   loading does with it runs at each loading.
4. **A text after a line `use`.** A line that changes the grammar
   begins a reading of its own for the lines after it. Those lines
   are read as now.

## 6. Risks

1. **A terminal that says too little.** A terminal that looked
   farther than it says lets a kept result stand for a text it does
   not fit, and the reading is wrong with no finding. §3.2 holds it
   two ways: silence means the end of the text, and the test on the
   cut text. A grammar written outside the platform is trusted for
   what its terminals say, as it is trusted today for how many bytes
   they read.
2. **Memory.** A reading held costs what §2.5 says: 69 megabytes for
   a text of 900 bytes of Allegretto, because every value put off is
   held with it. One reading held for a language is the bound of
   §3.4. Whether it is too much beside the two gigabytes a build of
   the standard language holds is for the build to measure.
3. **A count of steps moves.** A test that holds the steps of a
   loading holds another number for a text read after another. A
   count of steps is a loose measure of speed and not a condition of
   what a program means; each such test is seen to hold or its number
   is restated.
4. **The experiment is a proxy.** §2.5 measures Allegretto, with the
   look of a terminal reckoned and the rule of a line named. The
   design of §3 has not run.

## 7. Asks — ruled 2026-12-16, each as asked

1. Is the way of §3 the one to build, and §4 left?
2. Does a terminal say how far it looked (§3.2), with silence taken
   as the end of the text? The other way is for the kernel to measure
   what a function read of a text; it trusts no terminal, and it adds
   to the kernel.
3. Is the build in this order, each merged on green: `seen` carried
   and nothing kept; terminals saying how far they looked, with the
   test on the cut text; the rule of a line kept and a reading read
   after another; the host holding the first reading for a language,
   measured on `specialized.test.ts`?
