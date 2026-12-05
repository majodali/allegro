# The experiments, case by case

> **Status: a record for review** — written 2026-12-05 by the review
> session for B-208 (specialization and partial evaluation made one), at
> the maintainer's request: "I'd like to look at the original,
> specialized and by hand versions of each. Also note any details of
> interest in each case."
>
> **Reader**: the maintainer. Assumed known: what `specialize` is, and
> the measure of the experiments (`next/ext/experiments.test.ts`, its
> first comment).
>
> **Purpose**: to show, for each of the thirteen experiments, the
> program, what `specialize` makes of it and the one written by hand,
> with the steps and depth of each on every argument.

## How to read it

Each case is a module. `spec` is the program as one would write it
in general, with one thing known; it is what is specialized. `hand`
is the same written by hand for that one known thing.

The function made is not Allegro text. It is written from its
description (`describe`) in a notation of the script that prints
it:

- `{ a = x in body }` is a block; `shared.N` is a value held once
  for all its uses; `specialized.N` is a specialized instance bound
  by name.
- `p0_0` is the first parameter of the function it stands in.
  Every function numbers its own from `p0_0`.
- `-1` is the 64 bits all set, what `0 - 1` comes to. `1:01` and
  `1:00` are true and false. `0:` is no bits.
- A primitive is written by its name: `int.add`, `bits.int`. `get`,
  `same`, `count`, `length`, `slice`, `join`, `if` are the kernel's.

Every part below the notes is printed by a command, and can be
printed again after any change to the specializer:

```
npx tsx next/ext/show-experiment.ts            # every case
npx tsx next/ext/show-experiment.ts joined     # one case
```

The cases are in `next/ext/experiments.cases.ts`. The numbers are
of 2026-12-05, after the rules of §20 and §21 of
`docs/records/book-pass/one-evaluation-proposal.md`.

## The table

Steps over all of a case's arguments, and the deepest any argument
took in brackets.

| Case | Program | Made | By hand | On par |
|---|---|---|---|---|
| float | 3,440 (122) | 1,279 (141) | 398 (25) | no |
| arithmetic | 48,790 (283) | 23,303 (337) | 513 (38) | no |
| format | 129 (11) | 15 (6) | 12 (6) | yes |
| interpreter | 415 (14) | 55 (8) | 55 (8) | yes |
| shape | 84 (7) | 57 (7) | 27 (6) | no |
| handed | 334 (37) | 299 (37) | 128 (23) | no |
| running_total | 670 (205) | 670 (205) | 670 (6) | no |
| fib | 9,674 (33) | 9,674 (33) | 160 (6) | no |
| condition | 27 (6) | 15 (5) | 15 (6) | yes |
| into_branches | 31 (9) | 15 (5) | 17 (6) | yes |
| identity | 15 (5) | 12 (5) | 3 (6) | no |
| joined | 82 (8) | 36 (10) | 42 (10) | yes |
| known_in_part | 143 (10) | 40 (7) | 43 (7) | yes |

## float

The engine over a grammar of a floating-point literal, against a scanner written by hand.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
import engine
import grammar
byte = text.byte
digit(b) => b >= 48 && b < 58
ds(t, at) => if digit(byte(t, at)) then ds(t, at + 1) else at
some(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else 0 - 1
ended(t, at) => if at < 0 then 0 - 1 else if at * 8 == bits.length(t) then 1 else 0 - 1
accepts(r) => if is_failure(r) then 0 - 1 else 1
digits = grammar.run("digits", "09")
float = grammar.grammar(`float, {float: grammar.seq([digits, grammar.opt(grammar.seq([grammar.lit("."), digits])), grammar.opt(grammar.seq([grammar.one("e", "eeEE"), grammar.opt(grammar.one("sign", "++--")), digits])), grammar.end])})
p = engine.prepared(float)
export spec = t => accepts(engine.parses(p, t))
frac(t, at) => if at < 0 then at else if byte(t, at) == 46 then some(t, at + 1) else at
signed(t, at) => if byte(t, at) == 43 || byte(t, at) == 45 then at + 1 else at
expo(t, at) => if at < 0 then at else if byte(t, at) == 101 || byte(t, at) == 69 then some(t, signed(t, at + 1)) else at
export hand = t => ended(t, expo(t, frac(t, some(t, 0))))
```

What `specialize` makes of `spec`, in 1582 steps (31165 characters, 525 lines, 25 specialized instance(s) bound by name, 106 value(s) held):

```
{
  whole = (function 2) => if same(count(p0_0), 0)
    then []
    else if same(get(get(p0_0, `h), `end), p0_1)
      then [h: get(get(p0_0, `h), `value), t: `whole(get(p0_0, `t), p0_1)]
      else `whole(get(p0_0, `t), p0_1)
  fronted = (function 3) => if same(count(p0_1), 0)
    then p0_2
    else [h: [end: get(get(p0_1, `h), `end), stop: if int.gt(get(get(p0_1, `h), `end), get(p0_0, `end))
      then get(get(p0_1, `h), `stop)
      else get(p0_0, `stop), state: get(get(p0_1, `h), `state), via: if get(p0_0, `via)
      then 1:01
      else get(get(p0_1, `h), `via), value: [h: get(p0_0, `value), t: get(get(p0_1, `h), `value)]], t: `fronted(p0_0, get(p0_1, `t), p0_2)]
  laid = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `laid(get(p0_0, `t), put(p0_1, [], get(p0_0, `h)))
  as_seq_each = (function 1) => if same(count(p0_0), 0)
    then []
    else [h: [end: get(get(p0_0, `h), `end), stop: get(get(p0_0, `h), `stop), state: get(get(p0_0, `h), `state), via: get(get(p0_0, `h), `via), value: `laid(get(get(p0_0, `h), `value), [])], t: `as_seq_each(get(p0_0, `t))]
  maybe_each = (function 1) => if same(count(p0_0), 0)
    then []
    else [h: [end: get(get(p0_0, `h), `end), stop: get(get(p0_0, `h), `stop), state: get(get(p0_0, `h), `state), via: get(get(p0_0, `h), `via), value: [0: get(get(p0_0, `h), `value)]], t: `maybe_each(get(p0_0, `t))]
  farthest_end = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `farthest_end(get(p0_0, `t), `most(p0_1, get(get(p0_0, `h), `end)))
  most = (function 2) => if int.gt(p0_0, p0_1)
    then p0_0
    else p0_1
  in (function 1) => {
    specialized.1 = (function 3) => if int.lt(p0_2, count(p0_0))
      then if same(get(p0_0, p0_2), p0_1)
        then 1:01
        else specialized.1(p0_0, p0_1, int.add(p0_2, 1))
      else 1:00
    specialized.2 = (function 2) => if same(count(p0_0), 0)
      then []
      else if same(get(get(p0_0, `h), `end), p0_1)
        then [h: get(get(p0_0, `h), `value), t: (function 2) => if same(count(p0_0), 0)
          then []
          else if same(get(get(p0_0, `h), `end), p0_1)
            then [h: get(get(p0_0, `h), `value), t: `whole(get(p0_0, `t), p0_1)]
            else `whole(get(p0_0, `t), p0_1)(get(p0_0, `t), p0_1)]
        else specialized.2(get(p0_0, `t), p0_1)
    specialized.3 = (function 3) => {
      shared.26 = int.add(0, if int.gt(0, length(p0_0))
        then 0
        else text.until(p0_0, 0, 8:0a))
      shared.27 = put(p0_2, [], int.add(shared.26, 1))
      in if int.ge(0, p0_1)
        then p0_2
        else if int.ge(shared.26, p0_1)
          then p0_2
          else then(shared.27, specialized.4(p0_0, p0_1, int.add(shared.26, 1), shared.27))
    }
    specialized.4 = (function 4) => if int.ge(p0_2, p0_1)
      then p0_3
      else specialized.5(p0_0, p0_1, int.add(p0_2, if int.gt(int.mul(p0_2, 8), length(p0_0))
        then 0
        else text.until(p0_0, p0_2, 8:0a)), p0_3)
    specialized.5 = (function 4) => if int.ge(p0_2, p0_1)
      then p0_3
      else specialized.6(p0_0, p0_1, int.add(p0_2, 1), put(p0_3, [], int.add(p0_2, 1)))
    specialized.6 = (function 4) => then(p0_3, if int.ge(p0_2, p0_1)
      then p0_3
      else specialized.5(p0_0, p0_1, int.add(p0_2, if int.gt(int.mul(p0_2, 8), length(p0_0))
        then 0
        else text.until(p0_0, p0_2, 8:0a)), p0_3))
    specialized.8 = (function 9) => {
      shared.28 = specialized.10(p0_0, p0_1, p0_2, p0_3, p0_4, p0_5, p0_6, p0_7, p0_8)
      shared.30 = {
        shared.36 = if int.ge(int.mul(p0_7, 8), length(p0_0))
          then -1
          else text.byte(p0_0, p0_7)
        shared.37 = {
          shared.54 = if int.le(int.mul(p0_7, 8), length(p0_0))
            then text.starts(p0_0, p0_7, ".")
            else 1:00
          shared.55 = int.add(p0_7, if shared.54
            then 1
            else -1)
          shared.53 = if shared.54
            then [rs: [h: [end: shared.55, stop: shared.55, state: p0_8, via: 1:00, value: slice(p0_0, int.mul(p0_7, 8), if shared.54
              then 8
              else 18446744073709551608)], t: []], far: -1]
            else [rs: [], far: p0_7]
          shared.52 = get(shared.53, `rs)
          shared.56 = get(shared.53, `far)
          shared.57 = specialized.21(p0_0, p0_1, p0_2, p0_3, p0_4, p0_5, p0_6, get(get(shared.52, `h), `end), get(get(shared.52, `h), `state))
          shared.58 = specialized.22(p0_0, p0_1, p0_2, p0_3, p0_4, p0_5, p0_6, get(shared.52, `t), shared.56)
          in if same(count(shared.52), 0)
            then [rs: [], far: shared.56]
            else [rs: (function 3) => if same(count(p0_1), 0)
              then p0_2
              else [h: [end: get(get(p0_1, `h), `end), stop: if int.gt(get(get(p0_1, `h), `end), get(p0_0, `end))
                then get(get(p0_1, `h), `stop)
                else get(p0_0, `stop), state: get(get(p0_1, `h), `state), via: if get(p0_0, `via)
                then 1:01
                else get(get(p0_1, `h), `via), value: [h: get(p0_0, `value), t: get(get(p0_1, `h), `value)]], t: `fronted(p0_0, get(p0_1, `t), p0_2)](get(shared.52, `h), get(shared.57, `rs), get(shared.58, `rs)), far: (function 2) => if int.gt(p0_0, p0_1)
              then p0_0
              else p0_1(get(shared.57, `far), get(shared.58, `far))]
        }
        in if if int.ge(shared.36, 0)
            then same(slice(256:0000000000020000000000000000000000000000000000000000000000000000, shared.36, 1), 1:01)
            else 1:00
          then [rs: (function 1) => if same(count(p0_0), 0)
            then []
            else [h: [end: get(get(p0_0, `h), `end), stop: get(get(p0_0, `h), `stop), state: get(get(p0_0, `h), `state), via: get(get(p0_0, `h), `via), value: `laid(get(get(p0_0, `h), `value), [])], t: `as_seq_each(get(p0_0, `t))](get(shared.37, `rs)), far: get(shared.37, `far)]
          else [rs: [], far: p0_7]
      }
      shared.29 = specialized.12(p0_0, p0_1, p0_2, p0_3, p0_4, p0_5, p0_6, (function 1) => if same(count(p0_0), 0)
        then
… (25165 more characters; print the whole with LONG=100000000 before the command)
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"3.14"` | 1 | 651 (98) | 249 (117) | 68 (25) |
| `"12345"` | 1 | 323 (77) | 99 (85) | 75 (23) |
| `"1e10"` | 1 | 626 (114) | 231 (131) | 75 (23) |
| `"6.02e+23"` | 1 | 1092 (122) | 446 (141) | 98 (23) |
| `"1."` | -1 | 494 (98) | 190 (117) | 41 (23) |
| `"abc"` | -1 | 127 (60) | 32 (64) | 21 (23) |
| `""` | -1 | 127 (60) | 32 (64) | 20 (23) |
| **all** | | **3440 (122)** | **1279 (141)** | **398 (25)** |

Not on par. It asks: carrying a use into the branches; learning from a condition; the engine's own text.

**Of interest.**

- The whole function made is in `docs/records/book-pass/experiments-made/float.txt`: 525 lines, 25 specialized instances, 106 values held. The hand's scanner is five lines.
- The grammar is gone from it: no rule is looked up by name at a run. What is left is the engine's own way of working. It builds a list of results for every position (`fronted`, `whole`, `as_seq_each` at the top are the engine's list functions, still called), and the hand's scanner carries one number.
- Depth is worse than the program's: 141 against 122. Why is not looked into.
- **Where a trial failed.** Carrying a use into the branches was first built for any known value, structures included. The engine's result is a structure chosen by a test on the text: `if byte == 46 then {state: A, ...} else {state: B, ...}`. With that carried, every `get(result, \`state)` became a choice between two known states, and the engine's calls after it had known arguments. The specialization stopped after 10,473 steps with the answer `limit` and three instances made. It had not spent its budget, which is 3,000,000 steps: the host's stack was exhausted. The stack shows calls nested without end, each evaluating its argument ahead to learn whether it is known (`specializedFor`, `next/kernel/machine.ts`), the argument being the next call. With only bits and symbols carried it ends. Section 20.1 of `one-evaluation-proposal.md` first said the budget was spent tenfold; that was wrong and is corrected there.
- What it would take: carrying a structure, with the engine's loop over known states closed as a specialized instance for each state and not unfolded. One copy of the reader for each state is what the hand's scanner is, with the states as places in its text.

## arithmetic

The engine over sums and products with brackets, against a reader written by hand.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
import engine
import grammar
byte = text.byte
digit(b) => b >= 48 && b < 58
ds(t, at) => if digit(byte(t, at)) then ds(t, at + 1) else at
some(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else 0 - 1
ended(t, at) => if at < 0 then 0 - 1 else if at * 8 == bits.length(t) then 1 else 0 - 1
accepts(r) => if is_failure(r) then 0 - 1 else 1
number = grammar.run("number", "09")
arith = grammar.grammar(`all, {all: grammar.seq([grammar.ref(`sum), grammar.end]), sum: grammar.alt([grammar.seq([grammar.ref(`sum), grammar.lit("+"), grammar.ref(`product)]), grammar.ref(`product)]), product: grammar.alt([grammar.seq([grammar.ref(`product), grammar.lit("*"), grammar.ref(`atom)]), grammar.ref(`atom)]), atom: grammar.alt([number, grammar.seq([grammar.lit("("), grammar.ref(`sum), grammar.lit(")")])])})
p = engine.prepared(arith)
export spec = t => accepts(engine.parses(p, t))
atom(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else if byte(t, at) == 40 then closed(t, sum(t, at + 1)) else 0 - 1
closed(t, at) => if at < 0 then at else if byte(t, at) == 41 then at + 1 else 0 - 1
product(t, at) => more_products(t, atom(t, at))
more_products(t, at) => if at < 0 then at else if byte(t, at) == 42 then more_products(t, atom(t, at + 1)) else at
sum(t, at) => more_sums(t, product(t, at))
more_sums(t, at) => if at < 0 then at else if byte(t, at) == 43 then more_sums(t, product(t, at + 1)) else at
export hand = t => ended(t, sum(t, 0))
```

What `specialize` makes of `spec`, in 59030 steps (1459760 characters, 15126 lines, 293 specialized instance(s) bound by name, 2132 value(s) held):

```
{
  before = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else if same(count(p0_1), 0)
      then p0_0
      else [h: get(p0_0, `h), t: `before(get(p0_0, `t), p0_1)]
  marked = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `marked(get(p0_0, `t), [h: [end: get(get(p0_0, `h), `end), stop: get(get(p0_0, `h), `stop), state: get(get(p0_0, `h), `state), via: 1:01, value: get(get(p0_0, `h), `value)], t: p0_1])
  whole = (function 2) => if same(count(p0_0), 0)
    then []
    else if same(get(get(p0_0, `h), `end), p0_1)
      then [h: get(get(p0_0, `h), `value), t: `whole(get(p0_0, `t), p0_1)]
      else `whole(get(p0_0, `t), p0_1)
  laid = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `laid(get(p0_0, `t), put(p0_1, [], get(p0_0, `h)))
  as_seq_each = (function 1) => if same(count(p0_0), 0)
    then []
    else [h: [end: get(get(p0_0, `h), `end), stop: get(get(p0_0, `h), `stop), state: get(get(p0_0, `h), `state), via: get(get(p0_0, `h), `via), value: `laid(get(get(p0_0, `h), `value), [])], t: `as_seq_each(get(p0_0, `t))]
  fronted = (function 3) => if same(count(p0_1), 0)
    then p0_2
    else [h: [end: get(get(p0_1, `h), `end), stop: if int.gt(get(get(p0_1, `h), `end), get(p0_0, `end))
      then get(get(p0_1, `h), `stop)
      else get(p0_0, `stop), state: get(get(p0_1, `h), `state), via: if get(p0_0, `via)
      then 1:01
      else get(get(p0_1, `h), `via), value: [h: get(p0_0, `value), t: get(get(p0_1, `h), `value)]], t: `fronted(p0_0, get(p0_1, `t), p0_2)]
  class = [nothing: `shared_77, every: `shared_78, has: (function 2) => if int.ge(p0_1, 0)
    then same(slice(p0_0, p0_1, 1), 1:01)
    else 1:00, no_ranges: [], with_range: (function 3) => [lo: p0_1, hi: p0_2, t: p0_0], pairs: (function 1) => `pairs_from(p0_0, 0, `no_ranges), both: (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `both(get(p0_0, `t), `with_range(p0_1, get(p0_0, `lo), get(p0_0, `hi))), made: (function 1) => `stamped(p0_0, 256:0000000000000000000000000000000000000000000000000000000000000000), size: `shared_79]
  nothing = `zeros
  every = `ones
  pairs_from = (function 3) => if int.ge(p0_1, length(p0_0))
    then p0_2
    else `pairs_from(p0_0, int.add(p0_1, 16), `with_range(p0_2, `byte_at(p0_0, p0_1), `byte_at(p0_0, int.add(p0_1, 8))))
  with_range = (function 3) => [lo: p0_1, hi: p0_2, t: p0_0]
  byte_at = (function 2) => bits.int(slice(p0_0, p0_1, 8))
  no_ranges = []
  both = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `both(get(p0_0, `t), `with_range(p0_1, get(p0_0, `lo), get(p0_0, `hi)))
  stamped = (function 2) => if same(count(p0_0), 0)
    then p0_1
    else `stamped(get(p0_0, `t), `stamp(p0_1, get(p0_0, `lo), get(p0_0, `hi)))
  stamp = (function 3) => join(join(slice(p0_0, 0, p0_1), slice(256:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, 0, int.add(int.sub(p0_2, p0_1), 1))), slice(p0_0, int.add(p0_2, 1), int.sub(255, p0_2)))
  size = (function 1) => `size_from(p0_0, 0, 0)
  size_from = (function 3) => if same(p0_1, 256)
    then p0_2
    else `size_from(p0_0, int.add(p0_1, 1), if `has(p0_0, p0_1)
      then int.add(p0_2, 1)
      else p0_2)
  has = (function 2) => if int.ge(p0_1, 0)
    then same(slice(p0_0, p0_1, 1), 1:01)
    else 1:00
  shared = []
  shared_2 = []
  shared_3 = get(`class, `no_ranges)
  shared_4 = get([op: `ref, gives: [], name: `sum], `gives)
  shared_5 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `gives)
  shared_6 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `name)
  shared_7 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `step)
  shared_8 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `part)
  shared_9 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `known)
  shared_10 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `ranges)
  shared_11 = get([op: `term, gives: [], name: "the end of the text", match: (function 2) => if same(int.mul(p0_1, 8), length(p0_0))
    then 0
    else int.neg(1), step: `shared, part: `shared_2, stateful: 1:00, spaced: 1:00, unless: [], known: 1:00, ranges: `shared_3, empty: 1:01], `empty)
  first_byte = (function 1) => if same(length(p0_0), 0)
    then 0
    else bits.int(slice(p0_0, 0, 8))
  shared_12 = []
  shared_13 = []
  shared_14 = get(`class, `with_range)(get(`class, `no_ranges), `first_byte("+"), `first_byte("+"))
  shared_15 = same(length("+"), 0)
  shared_16 = get([op: `ref, gives: [], name: `sum], `gives)
  shared_17 = get([op: `term, gives: [], name: "+", match: (function 2) => if if int.le(int.mul(p0_1, 8), length(p0_0))
      then text.starts(p0_0, p0_1, "+")
      else 1:00
    then int.div(8, 8)
    else int.neg(1), st
… (1453760 more characters; print the whole with LONG=100000000 before the command)
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"1+2*3"` | 1 | 5520 (175) | 2557 (209) | 97 (25) |
| `"(1+2)*3"` | 1 | 27618 (234) | 13364 (286) | 134 (38) |
| `"12*(3+4*5)+6"` | 1 | 12845 (283) | 6259 (337) | 198 (38) |
| `"1+"` | -1 | 2589 (123) | 1075 (149) | 58 (23) |
| `""` | -1 | 218 (65) | 48 (83) | 26 (23) |
| **all** | | **48790 (283)** | **23303 (337)** | **513 (38)** |

Not on par. It asks: the same, and a rule that begins with itself read as a loop.

**Of interest.**

- The function made is 1.46 million characters: 15,126 lines, 293 specialized instances, 2,132 values held. It is not kept in the repository. It takes 48% of the program's steps and twenty-six times the hand's.
- Specializing takes 59,030 steps, more than the program takes over all five arguments.
- The rules of §21 changed it both ways. In a trial with only a symbol known, specializing took 10,490 steps and made 179,006 characters, for 24,464 steps at a run. With a structure known in part as well it takes 59,030 and makes eight times the text, for 5% fewer steps at a run.
- The text shows values of the grammar that nothing has evaluated: `same(length("+"), 0)`, `int.div(8, 8)`. They sit in entries of known structures that the specialization never read. A run that reads one works it out then, once.
- **The measure that was wrong** was this case (record §20.3 of `one-evaluation-proposal.md`): 2,008 steps, from a function made that gave no value.
- The rule `sum: sum "+" product | product` begins with itself. The engine reads it by growing a seed; the hand writes a loop (`more_sums`). No rule of the specializer makes the one from the other.

## format

A text put together after a known format.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
fmt(f, a) => if f.k == `end then "" else if f.k == `lit then f.s ++ fmt(f.next, a) else a ++ fmt(f.next, a)
form = {k: `lit, s: "x=", next: {k: `arg, next: {k: `lit, s: ", again ", next: {k: `arg, next: {k: `end}}}}}
export spec = a => fmt(form, a)
export hand = a => "x=" ++ a ++ ", again " ++ a
```

What `specialize` makes of `spec`, in 43 steps (81 characters, 1 lines, 0 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => join("x=", join(p0_0, join(3179648433567395360, join(p0_0, 0:))))
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"7"` | 96:783d372c20616761696e2037 | 43 (11) | 5 (6) | 4 (6) |
| `"seventy"` | 192:783d736576656e74792c20616761696e20736576656e7479 | 43 (11) | 5 (6) | 4 (5) |
| `""` | 80:783d2c20616761696e20 | 43 (11) | 5 (6) | 4 (5) |
| **all** | | **129 (11)** | **15 (6)** | **12 (6)** |

On par: by the measure of 2026-12-10 it is: 0.91 in steps, 1.00 in depth.

**Of interest.**

- The last `join(p0_0, 0:)` joins the argument to the empty text: the format's end. It is the one step more than the hand's. `0:` is no bits. An identity of `join` would remove it; see `identity`.
- `3179648433567395360` is the eight bytes of `", again "` printed as a number: the notation of the script prints any 64 bits so.

## interpreter

A small language with a loop, run on a known program and an unknown number.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
run(p, x) => if p.k == `end then x else if p.k == `add then run(p.next, x + p.n) else if p.k == `mul then run(p.next, x * p.n) else if x < p.limit then run(p, run(p.body, x)) else run(p.next, x)
prog = {k: `while, limit: 100, body: {k: `add, n: 3, next: {k: `mul, n: 2, next: {k: `end}}}, next: {k: `add, n: 1, next: {k: `end}}}
export spec = x => run(prog, x)
loop(x) => if x < 100 then loop((x + 3) * 2) else x + 1
export hand = x => loop(x)
```

What `specialize` makes of `spec`, in 75 steps (258 characters, 8 lines, 1 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => {
  specialized.2 = (function 1) => if int.lt(p0_0, 100)
    then specialized.2(int.mul(int.add(p0_0, 3), 2))
    else int.add(p0_0, 1)
  in if int.lt(p0_0, 100)
    then specialized.2(int.mul(int.add(p0_0, 3), 2))
    else int.add(p0_0, 1)
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `1` | 107 | 193 (14) | 25 (8) | 25 (8) |
| `5` | 171 | 193 (14) | 25 (8) | 25 (8) |
| `200` | 201 | 29 (8) | 5 (5) | 5 (4) |
| **all** | | **415 (14)** | **55 (8)** | **55 (8)** |

On par: since 2026-12-05 a specialized instance that does not come to call itself is written in where it is called: the two straight parts of the program are in the loop, as the hand wrote them.

**Of interest.**

- The loop is `specialized.2`, and it is the hand's `loop` exactly. The body of the function made is the loop's own body once more: the first turn.
- Before 2026-12-05 the two straight parts were functions of their own: `specialized.1 = x => (x + 3) * 2` and `specialized.3 = x => x + 1`.

## shape

A structure compared, entry by entry, with one that is known.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
alike(a, b, i) => i == count(a) || (get(a, key(a, i)) == get(b, key(a, i)) && alike(a, b, i + 1))
model = {x: 1, y: 2, z: 3}
export spec = r => alike(model, r, 0)
export hand = r => r.x == 1 && r.y == 2 && r.z == 3
```

What `specialize` makes of `spec`, in 25 steps (341 characters, 10 lines, 1 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => {
  specialized.1 = (function 2) => if same(p0_1, 3)
    then 1:01
    else if same(get([x: 1, y: 2, z: 3], key([x: 1, y: 2, z: 3], p0_1)), get(p0_0, key([x: 1, y: 2, z: 3], p0_1)))
      then specialized.1(p0_0, int.add(p0_1, 1))
      else 1:00
  in if same(1, get(p0_0, `x))
    then specialized.1(p0_0, 1)
    else 1:00
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `{x: 1, y: 2, z: 3}` | 1:01 | 45 (7) | 34 (7) | 12 (6) |
| `{x: 1, y: 5, z: 3}` | 1:00 | 26 (7) | 17 (7) | 9 (6) |
| `{x: 0, y: 2, z: 3}` | 1:00 | 13 (7) | 6 (6) | 6 (6) |
| **all** | | **84 (7)** | **57 (7)** | **27 (6)** |

Not on par. It asks: a number worked out anew that is bounded by a known count.

**Of interest.**

- The first entry is decided: `same(1, get(p0_0, \`x))`. The index is then `0 + 1`, a number worked out during the specialization. Such a number is not taken as known when a specialized instance is made (a limit stated in `next/ext/specialize.test.ts`, "the same pattern walked by a number"), so `specialized.1` takes the index as an unknown and looks the key up in the known structure at every turn.
- The hand knows there are three entries. The specializer would have to see that the index is bounded by `count(model)`, which is known.
- Tried on 2026-12-05 and not built: the index kept known for four calls. The function made is then the three tests and nothing else, 26 steps at a depth of 6, and on par. The trial breaks five tests that hold the present rule; it is an ask (§22.2 of `one-evaluation-proposal.md`).

## handed

Two known functions each applied to every item of a list, and the items added up.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
map(f, l) => if count(l) == 0 then [] else {h: f(l.h), t: map(f, l.t)}
total(l) => if count(l) == 0 then 0 else l.h + total(l.t)
export spec = l => total(map(x => x * 2, map(x => x + 1, l)))
go(l) => if count(l) == 0 then 0 else (l.h + 1) * 2 + go(l.t)
export hand = l => go(l)
```

What `specialize` makes of `spec`, in 67 steps (925 characters, 23 lines, 3 specialized instance(s) bound by name, 3 value(s) held):

```
(function 1) => {
  specialized.1 = (function 1) => if same(count(p0_0), 0)
    then []
    else [h: (function 1) => int.add(p0_0, 1)(get(p0_0, `h)), t: specialized.1(get(p0_0, `t))]
  specialized.2 = (function 1) => if same(count(p0_0), 0)
    then 0
    else int.add(get(p0_0, `h), specialized.2(get(p0_0, `t)))
  specialized.3 = (function 1) => if same(count(p0_0), 0)
    then []
    else [h: (function 1) => int.mul(p0_0, 2)(get(p0_0, `h)), t: specialized.3(get(p0_0, `t))]
  in {
    shared.1 = same(count(p0_0), 0)
    shared.2 = if shared.1
      then []
      else [h: int.add(get(p0_0, `h), 1), t: specialized.1(get(p0_0, `t))]
    shared.3 = get(shared.2, `t)
    in if shared.1
      then 0
      else int.add(int.mul(get(shared.2, `h), 2), specialized.2(if same(count(shared.3), 0)
        then []
        else [h: (function 1) => int.mul(p0_0, 2)(get(shared.3, `h)), t: specialized.3(get(shared.3, `t))]))
  }
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `{h: 1, t: {h: 2, t: {h: 3, t: []}}}` | 18 | 94 (27) | 81 (27) | 36 (13) |
| `{h: 5, t: {h: 4, t: {h: 3, t: {h: 2, t: {h: 1, t: {h: 0, t: {h: 9, t: {h: 8, t: []}}}}}}}}` | 80 | 224 (37) | 211 (37) | 86 (23) |
| `[]` | 0 | 16 (15) | 7 (8) | 6 (5) |
| **all** | | **334 (37)** | **299 (37)** | **128 (23)** |

Not on par. It asks: a function written in place handed on; two passes over a list made one.

**Of interest.**

- Each `map` is an instance of its own, with its function inside it: `(function 1) => int.add(p0_0, 1)(get(p0_0, \`h))` is the function written in place, applied where it stands. It is not reduced to `int.add(get(p0_0, \`h), 1)` inside an instance; in the body it is.
- The first item is joined through: `int.mul(get(shared.2, \`h), 2)`. From the second item on, three functions walk three lists.
- The gain since 2026-12-05 (331 steps to 299) is the carried test of `shared.1`.

## running_total

A sum that calls itself and then adds, against a loop with a running total.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
sum_to(n) => if n == 0 then 0 else n + sum_to(n - 1)
export spec = n => sum_to(n)
acc(n, s) => if n == 0 then s else acc(n - 1, s + n)
export hand = n => acc(n, 0)
```

What `specialize` makes of `spec`, in 12 steps (226 characters, 8 lines, 1 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => {
  specialized.1 = (function 1) => if same(p0_0, 0)
    then 0
    else int.add(p0_0, specialized.1(int.sub(p0_0, 1)))
  in if same(p0_0, 0)
    then 0
    else int.add(p0_0, specialized.1(int.sub(p0_0, 1)))
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `10` | 55 | 65 (25) | 65 (25) | 65 (6) |
| `100` | 5050 | 605 (205) | 605 (205) | 605 (6) |
| **all** | | **670 (205)** | **670 (205)** | **670 (6)** |

Not on par. It asks: a proved law: that adding is associative.

**Of interest.**

- Steps are equal for all three. The case is about depth alone: 205 against 6.
- The hand's loop adds in another order. To make it, the specializer must know that adding is associative, and that is a law to be proved, not a rewriting it may assume.

## fib

The Fibonacci numbers as first written, against a loop.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
fib(n) => if n < 2 then n else fib(n - 1) + fib(n - 2)
export spec = n => fib(n)
step(n, a, b) => if n == 0 then a else step(n - 1, b, a + b)
export hand = n => step(n, 0, 1)
```

What `specialize` makes of `spec`, in 16 steps (290 characters, 8 lines, 1 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => {
  specialized.1 = (function 1) => if int.lt(p0_0, 2)
    then p0_0
    else int.add(specialized.1(int.sub(p0_0, 1)), specialized.1(int.sub(p0_0, 2)))
  in if int.lt(p0_0, 2)
    then p0_0
    else int.add(specialized.1(int.sub(p0_0, 1)), specialized.1(int.sub(p0_0, 2)))
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `10` | 55 | 796 (23) | 796 (23) | 65 (6) |
| `15` | 610 | 8878 (33) | 8878 (33) | 95 (6) |
| **all** | | **9674 (33)** | **9674 (33)** | **160 (6)** |

Not on par. It asks: remembering results, and the arithmetic relation between neighbouring calls.

**Of interest.**

- Nothing is known but the function, and the function made is the function.
- The hand's loop is another algorithm. This case marks the edge of what specialization is for.

## condition

A test made again inside the branch where it is already decided.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
byte = text.byte
export spec = t => if byte(t, 0) == 47 then (if byte(t, 0) == 47 then 1 else 2) else (if byte(t, 0) == 47 then 3 else 4)
export hand = t => if byte(t, 0) == 47 then 1 else 4
```

What `specialize` makes of `spec`, in 11 steps (65 characters, 3 lines, 0 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => if same(text.byte(p0_0, 0), 47)
  then 1
  else 4
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"/"` | 1 | 9 (6) | 5 (5) | 5 (6) |
| `"x"` | 4 | 9 (6) | 5 (5) | 5 (5) |
| `""` | 4 | 9 (6) | 5 (5) | 5 (5) |
| **all** | | **27 (6)** | **15 (5)** | **15 (6)** |

On par: since 2026-12-09 a branch knows how its condition came out. The function made takes the steps of the one written by hand and is one level less deep.

**Of interest.**

- The function made takes fewer steps than the hand's (25 against 34). The hand's calls `byte`; the function made has its body in place.

## into_branches

A result of one of two known shapes, tested by the caller.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
byte = text.byte
found(t) => if byte(t, 0) == 47 then {ok: true, at: 1} else {ok: false, at: 0}
after(r) => if r.ok then r.at + 10 else 0 - 1
export spec = t => after(found(t))
export hand = t => if byte(t, 0) == 47 then 11 else 0 - 1
```

What `specialize` makes of `spec`, in 11 steps (67 characters, 3 lines, 0 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => if same(text.byte(p0_0, 0), 47)
  then 11
  else -1
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"/"` | 11 | 11 (9) | 5 (5) | 5 (6) |
| `"x"` | -1 | 10 (9) | 5 (5) | 6 (5) |
| `""` | -1 | 10 (9) | 5 (5) | 6 (5) |
| **all** | | **31 (9)** | **15 (5)** | **17 (6)** |

On par: since 2026-12-05 a use of a choice between two known values is carried into its branches. The function made takes fewer steps than the one written by hand: `0 - 1` is worked out.

**Of interest.**

- Neither structure is built. Before 2026-12-05 the function made built the one chosen and read `ok` and `at` from it.
- `-1` is `0 - 1` worked out.

## identity

Arithmetic that comes to nothing once a number is known.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
moved(at, by, scale) => (at + by - by) * scale
export spec = at => moved(at, 0, 1)
export hand = at => at
```

What `specialize` makes of `spec`, in 5 steps (56 characters, 1 lines, 0 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => int.mul(int.sub(int.add(p0_0, 0), 0), 1)
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `0` | 0 | 5 (5) | 4 (5) | 1 (6) |
| `7` | 7 | 5 (5) | 4 (5) | 1 (2) |
| `1000` | 1000 | 5 (5) | 4 (5) | 1 (2) |
| **all** | | **15 (5)** | **12 (5)** | **3 (6)** |

Not on par. It asks: arithmetic identities.

**Of interest.**

- `int.add(p0_0, 0)` is `p0_0` only if `p0_0` is a number of 64 bits. Of anything else `int.add` is a refutation, and removing it would make a function that answers where the program refutes. The identity needs the type of the argument, which the kernel does not have; the standard language's types would give it.

## joined

One byte read by four tests.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))
export spec = t => if byte(t, 0) == 10 then 1 else if byte(t, 0) == 11 then 2 else if byte(t, 0) == 12 then 4 else if byte(t, 0) == 13 then 5 else 3
pick(b) => if b == 10 then 1 else if b == 11 then 2 else if b == 12 then 4 else if b == 13 then 5 else 3
export hand = t => pick(byte(t, 0))
```

What `specialize` makes of `spec`, in 45 steps (307 characters, 14 lines, 0 specialized instance(s) bound by name, 1 value(s) held):

```
(function 1) => {
  shared.1 = if int.ge(0, length(p0_0))
    then -1
    else bits.int(slice(p0_0, 0, 8))
  in if same(shared.1, 10)
    then 1
    else if same(shared.1, 11)
      then 2
      else if same(shared.1, 12)
        then 4
        else if same(shared.1, 13)
          then 5
          else 3
}
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"x"` | 3 | 45 (8) | 19 (10) | 22 (10) |
| `""` | 3 | 37 (7) | 17 (10) | 20 (9) |
| **all** | | **82 (8)** | **36 (10)** | **42 (10)** |

On par: since 2026-12-05 equal expressions left in one body are one value: the byte is read once. The function made takes fewer steps than the one written by hand, and is as deep.

**Of interest.**

- `shared.1` is the byte, held once. Before 2026-12-05 the expression stood four times.
- Depth is 10 against the program's 8. The hand's is 10 as well.

## known_in_part

Rules found by name in a structure that also holds the text, as the engine's context does.

The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.

```
byte = text.byte
named(c, name, at) => step(c, get(c.rules, name), at)
step(c, p, at) => if p.k == `end then at else if byte(c.text, at) == p.b then named(c, p.then, at + 1) else 0 - 1
rules = {first: {k: `b, b: 47, then: `second}, second: {k: `b, b: 47, then: `third}, third: {k: `b, b: 32, then: `last}, last: {k: `end}}
export spec = t => named({text: t, rules: rules}, `first, 0)
export hand = t => if byte(t, 0) == 47 then (if byte(t, 1) == 47 then (if byte(t, 2) == 32 then 3 else 0 - 1) else 0 - 1) else 0 - 1
```

What `specialize` makes of `spec`, in 55 steps (176 characters, 7 lines, 0 specialized instance(s) bound by name, 0 value(s) held):

```
(function 1) => if same(text.byte(p0_0, 0), 47)
  then if same(text.byte(p0_0, 1), 47)
    then if same(text.byte(p0_0, 2), 32)
      then 3
      else -1
    else -1
  else -1
```

| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |
|---|---|---|---|---|
| `"// x"` | 3 | 53 (10) | 13 (7) | 13 (7) |
| `"//x"` | -1 | 45 (10) | 13 (7) | 14 (7) |
| `"/"` | -1 | 30 (10) | 9 (6) | 10 (6) |
| `""` | -1 | 15 (10) | 5 (5) | 6 (5) |
| **all** | | **143 (10)** | **40 (7)** | **43 (7)** |

On par: since 2026-12-05 a structure is known in part and a symbol is known: the function made is the three tests and nothing else. Until the cases read a byte in one step it was one level deeper than the one written by hand, which called a function to read a byte where the function made had the read written in.

**Of interest.**

- The function made is the three tests and nothing else: no rule is looked up, no context is built, no function is called. It takes 72 steps where the hand's takes 102; the hand's calls `byte`.
- Before the rules of §21 it took 147 steps. The context `{text: t, rules: rules}` is a structure made anew with an unknown in it. Handed to `named` it was an unknown argument whole, and the instance read `rules` from it at every turn. The rule's name, a symbol, was not known to an instance either.
- It is one level deeper than the hand's: 9 against 8. By the measure it is not on par in depth: 0.47 of the way from the program's 10 to the hand's 8. The level is not the specializer's: the same three tests written by hand with `byte` written out in place take 77 steps at a depth of 9. A choice written in place is one level deeper than a call of a function that makes it (§22.4 of `one-evaluation-proposal.md`).
- This is the engine's own shape in small. The engine cases moved little by the same rules: what holds them is not the context.
