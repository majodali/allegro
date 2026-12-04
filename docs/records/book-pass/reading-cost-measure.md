# Trial C, chunk C1: where the steps of a reading go

> **Record.** Chunk C1 (where the steps of a reading go) of trial C, in
> `docs/plans/harness-decided-trials.md` section 11, under
> B-210 (the harness-decided trials). Reader: the orchestrating session
> and the maintainer, who choose the mends of chunk C2. Measured on
> `origin/main` at `4ac87603`, 2026-12-04. Main has since moved, to
> `cc7c4fae` (documents only) and then past #406, which changed
> `loader.alg` and `run.ts` ("a language kept between loadings"). After
> merging #406 I ran the score: it printed 31 of 31 trees and
> 8,420,188 steps, so no count here is changed by it. I did not check
> in the code why (my reading is that the score's driver does not read
> through the loader's kept language). No file of the boundary or of the
> oracle was changed by this chunk; the merge brought in #406's changes
> to `loader.alg` and `run.ts`.

## Asks

1. Rule whether `analysis.alg` and `change.alg` join the boundary of
   trial C. They hold 1,503,505 of the 8,420,188 steps (17.9%), they are
   outside the ten files, and the largest class-1 costs run in them.
2. Rule whether a test written to cost fewer steps counts as class 1.
   Cost 2 below (an integer `==` costs two steps) is one. I counted it
   in class 1 provisionally. Per section 11 of the plan, a mend of it in
   chunk C2 waits for this ruling.
3. Ratify the glob that names this record in the `boundary` header of
   `docs/plans/harness-decided-trials.md`. The orchestrating session
   added it because the lane check needs it.

## What is already covered

The two classes and the rule for a cost that cannot be sorted are
section 11 of the plan. This record applies them and decides nothing
beyond them.

## What changed

Everything in this file is new.

## Terms introduced

No terms introduced. "Application" below is the kernel's own word for
one evaluation of a call or an operation, which costs one step.

## Outcome: the totals by class

The 31 texts cost 8,420,188 steps. Each step is sorted by the rules of
the method section. Class 1 is counted as the steps sorted to the
cost, in the code the cost runs in. A mend cannot save more than that
from those steps, but it can also remove steps sorted to another class:
cost 5's mend saved 288,567, more than its 171,080 class-1 steps,
because it also removed 105,690 steps of class 2 and 21,138 unsorted
steps (see cost 5). The savings measured on copies are given per cost.

Cost 2 is in class 1 only provisionally (Ask 2). The totals are shown
with it and without it. Without it, its 458,247 steps are unsorted.

| Class | With cost 2 in class 1 | Share | Without it | Share |
|---|---|---|---|---|
| Class 1, work the engine need not do | 2,132,631 | 25.3% | 1,674,384 | 19.9% |
| Class 2, the cost of being interpreted (left for B-208 (specialization and partial evaluation made one)) | 2,366,260 | 28.1% | 2,366,260 | 28.1% |
| Unsorted | 3,921,297 | 46.6% | 4,379,544 | 52.0% |

Class 2 is a lower bound: only the clear patterns of the method
section are counted. Most of the unsorted steps are the work the
reading does with the text (matching terminals, building and joining
result lists, places). They are not interpretation and I did not find
them repeated, except where a cost below says so.

Mends tried on copies of the tree, one at a time, each with every one of
the 31 trees equal to the one kept: 288,567 steps (3.4%) for the lines
table, 257,972 (3.1%) for the integer tests in `engine.alg`, 138,807
(1.6%) for the class test, 83,193 (1.0%) for the second errors check
in `reader.alg`. Together 768,539 steps (9.1%); they were not run
together.

**Three things to read before the costs.**

- The score's driver (`next/ext/reading-score.ts`, a file of the oracle)
  prepares the standard grammar again at every one of its 11 standard
  readings, and each `use` line prepares one too: 20 preparations in
  all. So costs 1, 3 and 4, which are all grammar preparation, are
  weighted by those 20. A real program prepares a grammar once and
  would pay them once. The count of
  13 integer tests in `engine.alg` for cost 2 holds for these texts: it
  is the set of tests I rewrote, not every such test in the file.
- No mend in the boundary removes that repetition. Only a cheaper
  preparation helps.
- Whether these 31 texts stand for real use is not known. They are the
  oracle's fixed list: 20 read as Allegretto and 11 as the standard
  language, 10 of them refused. One text, `standard.alg`, costs
  3,650,019 steps, 43.3% of the sum, so the shares are mostly that
  text's. I took no profile of any other program. A different mix of
  texts would change the shares, and I do not know in which direction.

## Class 1, largest first

"Steps" is what the cost takes across the 31 texts and its share of
8,420,188. The shares are of the applications and charges sorted to the
cost, with no step in two costs.

**How the costs add up.** The six costs below list 2,238,321 steps; the
class-1 total is 2,132,631. The difference is 105,690, and it is all
in cost 5:

- Cost 1 is 382,191 + 200,347 = 582,538 steps.
- Cost 2 is 458,247, and none of those steps is also counted in
  another cost. The charges of a `count` test are sorted to cost 2 even
  where the test lies in a function of cost 1, 3 or 4. The other costs
  count only applications.
- Cost 3 is 433,744, cost 4 is 279,642, cost 6 is 207,380.
- Cost 5 lists 276,770 = 171,080 + 105,690. The 105,690 are the
  `grammar.byte` calls it makes, which are sorted to class 2 (the
  hand-on wrapper), so only 171,080 are in class 1.

582,538 + 458,247 + 433,744 + 279,642 + 171,080 + 207,380 = 2,132,631.

The class-1 shares add up the same way: 6.9% + 5.4% + 5.2% + 3.3% +
2.0% + 2.5% = 25.3%. Cost 5 counts 2.0% here, not the 3.3% of its full
276,770 steps.

1. **The begin-set of a rule walked again for every item.** `begins`
   follows every rule its form reaches, from nothing, for each `alt`
   item, each `star`, `opt` and `turns` item, again in `shared` for each
   item, and again in `growing` for each rule. A prepared grammar has
   about 13 rules and takes about 85 rule-body walks. The seen-set is
   `set`/`map`, used nowhere else in the score.
   - Steps: 582,538 (6.9%). Not tried on a copy.
   - Inside the boundary: `map.alg`, `set.alg`.
   - Outside: `analysis.alg` (`begins`, `begins_each`, `begins_seq`,
     `begins_term`, `begins_rule`, `shared`, `noted`), which holds
     382,191 of the steps. The mend is mostly there.
2. **An integer `==` costs two steps; an order test costs one.** The
   kernel charges a step for comparing 64 bits. Every `count(l) == 0`
   and `i == count(items)` pays it. 578,429 steps are such charges;
   458,247 are on `count` tests. Provisional, see Ask 2.
   - Steps: 458,247 (5.4%).
   - Inside the boundary: `engine.alg` 330,364; `class.alg` 27,688;
     `map.alg` 20,169; `levels.alg` 4,033; `grammar.alg` 312;
     `reader.alg` 172.
   - Outside: `analysis.alg` 62,960; `change.alg` 9,359;
     `allegretto.alg` 3,190.
   - Measured: 13 tests of `engine.alg` written as `count(x) > 0` with
     the branches swapped, -257,972.
3. **The errors check run 2.55 times for each grammar.** `errors(g)` ran
   51 times for 20 prepared grammars: `change.whole`, then
   `reader.whole`, then `analysis.sound`. Inside it `unknown_in` scans
   every rule name for each `ref` with `has_rule`, which is linear.
   - Steps: 433,744 (5.2%).
   - Inside the boundary: `reader.alg` `whole`.
   - Outside: `analysis.alg` (`errors`, `unknown`, `unknown_in`,
     `unknown_items`, `has_rule`, `reached`), where nearly all the steps
     are; `change.alg` `whole`.
   - Measured: dropping `reader.whole`, which `change.whole` makes
     redundant, -83,193.
4. **A class made again for every item.** `class.made` ran 1,339 times
   for far fewer distinct sets; each time `ordered` and `placed` sort
   the ranges by insertion and `laid` slices and joins.
   - Steps: 279,642 (3.3%). Not tried on a copy.
   - Inside the boundary: `class.alg` (`made`, `ordered`, `placed`,
     `after`, `laid`, `both`). Outside: none.
5. **The table of line starts is built a byte at a time.**
   `line_starts` calls `grammar.byte` for each of the 21,138 bytes read
   (about 13 steps each), where `grammar.reach(text, i, "
")` is one
   step to the next newline.
   - Steps: 276,770 (3.3%) = 171,080 in `line_starts` and
     `line_starts_next` (2.0%, the class-1 share) + 105,690 in the
     `grammar.byte` calls (class 2, above).
   - Inside the boundary: `engine.alg`, `grammar.alg`. Outside: none.
   - Measured: `line_starts` by `grammar.reach`, -288,567. This exceeds
     the 276,770 because 21,138 more steps lie in the test
     `grammar.byte(text, i) == 10`, whose charge is sorted to unsorted;
     the mend also adds 9,341 steps of its own:
     276,770 + 21,138 - 9,341 = 288,567.
6. **Testing one bit of a class slices all 256.** `bits.slice(c, b, 1)`
   is not byte aligned, so the kernel charges `256 / 64 = 4` steps on
   each of 51,845 tests.
   - Steps: 207,380 (2.5%).
   - Inside the boundary: `class.alg` (`has`, `laid`, `zeros`,
     `ones`). Outside: none.
   - Measured: a class of 256 bytes, tested by an aligned slice,
     -138,807 net of the added `b * 8` and the longer class.

Costs 1, 3 and 4 are one family, the preparation of a grammar. The
family is 2,083,746 steps (24.7%): costs 1, 3 and 4, 1,295,924; the
rest of the preparation, 609,733 steps of application; and 178,089
charges in those files, of which 120,176 are cost 2's `count` tests and
57,913 are other charges. The files are `analysis.alg`, `change.alg`,
`map.alg`, `set.alg` and `class.alg` without `has`.

Files two mends touch together: costs 2 and 5 both touch `engine.alg`;
costs 4 and 6 both touch `class.alg`. Costs 2, 5 and 6 and the
`reader.alg` part of 3 are separable and each can be one pull request.
Cost 2 can be cut by file. A mend of cost 2 waits for Ask 2.


## Class 2, left for specialization

2,366,260 steps, 28.1%, by the clear patterns:

| Pattern | Steps |
|---|---|
| Choosing a form's way by values fixed when the grammar is prepared, and passing on: `read`, `plain`, `rule`, `ruled`, `settled`, `body_of`, `chain`, `acted`, `in_order`, `as_seq`; the walk of the prepared item chains in `sequence`, `branches`, `branch` | 1,850,331 |
| `grammar.byte`: a bounds test, then a hand-on to `text.byte`, 5 steps for each byte | 367,450 |
| Lookups of fields of a prepared form (`g.stateful`, `it.set`, `q.rules`) and flag tests outside those functions | 148,479 |

`plain` alone is 693,375 steps, 159,521 of them reads of `g.op` for a
chain of up to eight comparisons. A call is one step, so calls are only
15.7% of all steps. Reads (`get`) are 24.0%, tests (`if`) 19.2%,
comparisons (`==`) 12.0% and their charges 6.9%.

## Unsorted

3,921,297 steps, with cost 2's `count` charges not in it (they are in
class 1). The parts add up to the total:

| Part | Steps | Why not sorted |
|---|---|---|
| Result records rebuilt at each stage: `link`, `fronted`, `acted_each`, `as_seq_each`, `laid`, `turned`, `joined`, `before`, `longer`, `maybe_each` | 1,470,918 | Each stage walks the results again and copies five fields. A seq builds its value as a chain and lays it out afterwards. Whether that is a list walked twice, or needed because `put` appends, I did not settle. Rewriting the field reads through a helper took off only 24,249 steps. |
| Places: `line_at`, `line_half`, `location`, `located`, `place` | 388,759 | A binary search for each of 4,871 positions; 3,632 are distinct, so at most 25% is repeated. The score forces every place. |
| `terminal`, `barred`, `among`, `gate`, `stepped` | 296,148 | Matching and the reserved-word scan. The words are known when the grammar is prepared but the name is not. |
| Other functions of `engine.alg` | 303,078 | The largest are `branch` 80,217 (1.0%) and `grow` 66,771; not examined one by one. |
| Allegretto's blank scan (`blank`, `blank_on`) | 212,531 | Several terminals rescan the blanks from one position; I did not count how often. |
| The rest of `allegretto.alg` | 137,576 | The functions that make the tree. Needed work as far as I can tell. |
| `offside.alg` | 78,632 | The offside terminals. |
| `levels.alg` | 36,685 | Operator levels. |
| `grammar.alg`, without the `byte` wrapper | 106,683 | Terminal matching. |
| `class.alg`: the application steps of `has` (207,380) and other charges (32,183) | 239,563 | The byte test itself; its 256-bit charge is cost 6. The 207,380 applications and cost 6's 207,380 charges are equal by coincidence of two counts: `has` takes 4 applications per call (`&&`, `b >= 0`, `==`, `bits.slice`) and is charged 4 steps per call, over 51,845 calls. |
| Preparation not in costs 1 to 4 (`analysis.alg`, `change.alg`, `map.alg`) | 635,463 | The preparation's own work, 609,733 of application and 25,730 of charges. |
| `reader.alg` and other files | 15,261 | |

The parts sum to 3,921,297.

## Method

Reproducible without committing anything.

1. Copy `next/`, `dist/`, `src/`, `lib/`, `grammar/`, `package.json`
   and `tsconfig.json` to a directory outside the repository, with
   `node_modules` linked. In `next/kernel/machine.ts` of the copy, keep
   a global profile: in `evaluated`, before `step()` for an application
   `v`, set `current = v.at`; in `step()` count one step under the label
   (the text being read) and `current`; in `applied` count one under
   (label, the place of `v` with its byte range, the head: the function's
   place or the primitive's name); in `charge` count the steps under a
   tag (`same`, `slice`, `join`, `putcopy`, `layout`) and the place of
   the operation being computed (set at the top of `computed`). In the
   copy of `next/ext/reading-score.ts` set the label at each text and
   write the profile as JSON at exit.
2. Run `npx tsx next/ext/reading-score.ts` in the copy. It printed
   `31 of 31 trees ... 8420188 steps`, as on `main`, so the counting
   changed nothing. Applications (7,602,047) plus charges (818,141) are
   exactly the score. The 5,383,881 steps that start the kernel and
   read Allegretto's own functions are outside the score and are
   dropped.
3. Each application has a place with byte offsets, so its source text
   is its snippet. A function is the nearest line before it that begins
   a definition. Steps are summed by function, by snippet and by head.
4. Sorting rules, in `engine.alg`: a form's operation and flag tests
   (`g.op`, `g.acts`, `g.stateful`, ...), reads of fields of `g`, `it`,
   `q` and `items`, and the functions that only choose or hand on are
   class 2. The preparation's `errors`, `begins`, `class.made` and
   set steps, the integer-test charges, the class slice charges and the
   byte-wise lines table are class 1. Everything else is unsorted.
   `count(...)` tests counted once, as charges.
5. Savings: edit the named file in a second copy of the clean tree,
   run the score, and read the sum. The edits were: the 13 two-line
   `if count(x) == 0 then A else B` forms of `engine.alg` rewritten
   `if count(x) > 0 then B else A`; `line_starts` jumping by
   `grammar.reach(text, i, "\n")`; `class.alg` with classes of 256
   bytes (`zeros`, `ones` of 2,048 bits, `has` by `bits.slice(c, b * 8, 8)
   == yes`, `laid` in bytes); the two `whole(...)` wrappers removed in
   `reader.alg`'s `changed_grammar`; and `fronted`, `acted_each`,
   `as_seq_each` through helpers that take `rs.h` once. All trees stayed
   equal to those kept. None was committed.

The kernel has an observer (`Kernel.observe`) but it names calls, not
steps, and keeps no per-function count, so I counted in a copy.

## Parked questions

1. The boundary names ten files and not `analysis.alg` or `change.alg`
   (asked above). Without them costs 1 and most of 3 cannot be mended.
2. Is cost 2 class 1? It is a cost of how the kernel counts a
   comparison, which specialization would not remove. I sorted it class
   1 provisionally, and showed the totals without it, because the engine could do the same test for one step less.
3. The charge of a step to a place is that of the last operation
   begun. A few charges (about 313 `layout` steps) may sit on a
   neighbour's line. Totals are exact.
4. The class-2 patterns are by snippet and function. A different cut
   moves a few hundred thousand steps between class 2 and unsorted;
   class 1 is more exact.
5. The seq and star values built as a chain then laid out (unsorted
   above, about 245,000 steps in `as_seq_each` and `laid`): is a mend
   that builds the structure in order wanted? It changes the shape of
   `fronted` and `grow`.
