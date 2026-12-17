# What is known of a value not known — one form

> **Status: active** — proposed 2026-12-14 at the maintainer's request and
> ruled the same day (§11.1, §11.7). Where §3 to §7 and §11 differ, §11 holds.

This plan proposes one form for what the specializer knows of a
value it cannot work out, how that is found, and how it is used.
It follows `docs/records/book-pass/conforming-type.md`, whose step
4 (element facts) showed that the forms in use do not compose.

Read §1 for the outcome, §2 for what is there, §3 to §5 for the
proposal, §6 for every case with an example, §7 for the limits,
§8 for the order of building.

## 1. The outcome wanted

1. **One form.** What is known of a value is said in one
   structure, read by one piece of code, joined by one rule, and
   compared by one rule.
2. **What is left is what is known.** The expression the
   specializer leaves for a value is the first statement of what
   is known of it. Everything else is a conclusion read off that
   expression, and is never a second, separate account.
3. **Only the facts a program needs.** The form holds what the
   standard language and the test programs use. It is not a logic.
   A fact that needs more is said by pointing at the expression
   left, not by a richer formula.
4. **The measure does not change.** A change ships where steps a
   call fall on a case, with a test seen to fail with it off.

## 2. What is there

Read in `next/kernel/machine.ts` on 2026-12-14.

A value not known is the expression left for it: a parameter of
an instance, a call, or a name. That stays.

What is known beside that is held in five forms:

| What is known | Form | Held |
|---|---|---|
| A condition is true or false on a path | a fact keyed by the content of the expression | the list of facts in force |
| A field a value carries, its type say | a fact with a field, keyed by the expression it is about | the same list, read through four rules |
| What every answer of an instance carries | a map from a field to a set of at most four values | on the instance |
| A structure with some entries known | a copy with a placeholder at each entry not known | a table of such copies |
| Which instance a call goes to | a text written from the facts that apply | on the instance |

Each form has its own code to join two, to tell two alike, and to
say itself in the trace. The fourth and the fifth are not facts at
all. A sixth was about to be added: an entry known of an answer
(the method `out.concat`, with `out` not known).

Two things already work by reduction alone, with no fact:

- A read of a field a writer wrote in view is answered by what
  was written.
- A read of an entry of a structure written with unknowns in it is
  answered by the entry.

A value that is known carries its metadata fields on itself
(`fields` of a structure or of bits). An expression left carries
none.

## 3. The form

### 3.1 Two fields

What is known of a value is held in two metadata fields, on a
value that is known and on an expression left alike:

- **`type`**: the exact type, where one is known. It is the field
  there is today.
- **`knowledge`**: everything else, in the form of §3.2.

An expression left gets the same `fields` a value has. One read
serves both: reading `type` of something asks its fields first,
whether it is known or not.

### 3.2 What `knowledge` holds

`knowledge` is a list of items, all of which hold. Seven kinds of
item, and no others:

| Item | Says | Example |
|---|---|---|
| `keys [k1, k2, …]` | it is a structure with exactly these keys, in this order | a list of two arguments: `keys [0, 1]` |
| `entry k K` | the entry under `k` has what is known `K` (a type, a `knowledge`, or a value) | a bound method: `entry bound <concat of Array>` |
| `items K` | every entry has what is known `K` | a list of `Sq`: `items {type: Sq}` |
| `field f K` | the metadata field `f` has what is known `K`, for a field other than `type` | a unit, a refinement's name |
| `one of [K1, …, Kn]` | one of these holds, and which is not known; at most four | `Sq` or `Rect`: `one of [{type: Sq}, {type: Rect}]` |
| `holds e` | the condition `e` is true, where `e` is an expression left that reads this value | a counter in range: `holds (i < count(xs))` |
| `same e` | it is the same value as the expression `e`, known or left | after `if n == 0`: `same 0` |

- A list is the conjunction. `one of` is the only disjunction.
- `K` inside `entry`, `items` and `one of` is the same pair of
  `type` and `knowledge`, so the form nests.
- `holds` and `same` hold an expression, not a formula. That is
  the "point at the expression" of §1: no variables and no
  quantifier are written. `items` is the one quantifier there is,
  and it has no variable.

### 3.3 Sameness, the join, and the bound

- **The same.** Two pairs of `type` and `knowledge` are the same
  where the types are the same information and the lists hold the
  same items, in a fixed order of kinds and keys. `holds` and
  `same` compare their expressions by content, as two facts are
  compared today.
- **The join**, for a value that is one of two (a conditional not
  decided, the paths of a loop):
  - the same item on both sides is kept;
  - `type` on both sides, differing: `one of`, up to four, and
    dropped over four;
  - `entry k` on both sides: the join of the two, under the same
    key; on one side only, dropped;
  - `items` on both sides: the join; one side an empty structure:
    the other side's, since every item of nothing has it;
  - `keys` differing: dropped;
  - `holds` and `same` differing: dropped.
- **The bound.** `one of` holds four at most. Nesting goes four
  deep and no deeper, the depth two structures are compared to
  today. What is over a bound is dropped, never cut short: a
  dropped item says less and stays true.

A join only ever drops or widens. So a loop that joins what it
knew with what a turn gives reaches a fixed pair in a bounded
count of turns.

## 4. How it is found

In the order tried. The earlier way is always preferred.

1. **Reduction.** The expression that uses a value is evaluated
   against the expression left for it. A read of what was written
   gives what was written. Nothing is recorded: the answer is a
   value or a smaller expression. Most of what is called
   knowledge is this.
2. **Read off the node, once.** Where reduction does not answer,
   the question is asked of the node by its head, and the answer
   is written into the node's fields. The next read finds it
   there. The rules, by head:
   - a writer of a field: the field is what was written;
   - a structure written out: `keys`, and `entry` for each entry
     something is known of;
   - a conditional not decided: the join of its branches; a
     branch refuted takes nothing away;
   - a call of an instance: what the instance gives (way 4), said
     of this call's arguments;
   - a parameter of an instance: what the instance was made
     knowing of it;
   - a read by place of something with `items K`: `K`.
   An answer written into a node holds wherever the node is used.
   So only what follows from the node itself is written there.
3. **Learnt on a path.** A branch taken under a condition not
   decided knows the condition. That is not true of the node
   everywhere, so it is not written into the node. It is held for
   the branch, as facts in force are today, in the form of §3.2:
   `same` for an equality with something known, `holds` for any
   other condition. Leaving the branch drops it.
4. **Across a call.** A call that is not opened in place hands
   over, for each argument, its `type` and `knowledge` and nothing
   else. The instance is the one made for that pair; another call
   with the same pair meets it. When its body is evaluated, what
   its answer is known to have is read off the expression it left
   (way 2) and kept on the instance, said of its own parameters.
   That replaces the map of fields and the text.
5. **Around a loop.** An instance whose body calls it is evaluated
   knowing what its first call handed over. Where a call of
   itself hands over less, the instance is made again for the
   join, until a turn hands over no less. This is what "evaluated
   once more" does for a field today; it would do it for the
   whole pair.

## 5. How it is used

| Use | What reads it |
|---|---|
| A read of a field or an entry is answered while specializing | `type`, `field`, `entry`, `items`, `same` |
| A lookup of a method by name in a type is decided | `type` |
| A condition is decided, and its other branch is not written | `same`, `holds` |
| A check of a declared type or a refinement is decided and not written | `type`, `holds` |
| A call goes to an instance made for what is known | the whole pair, by sameness |
| A use of a value that is one of two is carried into each | `one of` |
| The trace says what was known and what answered | every item, said in one way |

One code path reads the pair for all of these. The four rules, the
map on the instance, the table of copies and the text go.

## 6. Every case, with an example

Each case: the program, what is found and how (the ways of §4),
what uses it. "Today" says whether it works now and by what.
Programs are in the standard language; `value.typed(a, Int)` makes
an `Int` of something not known.

### 6.1 A field written, read back

```
f(a) => value.typed(a, Int) + 1
```

`+` reads the type of its first operand. The operand is a writer
of `type` applied to `a`. Way 1: the read gives `Int`. The method
`add` of `Int` is looked up while specializing. Today: works, by
the rule "a field written in view".

### 6.2 A structure made with something not known, read by key

```
Sq = Type.define({side: Int})
f(a) => Sq(a).side
```

`Sq(a)` leaves a structure with `side` holding the expression for
`a`. Way 1: `.side` gives that expression. Today: works where the
making is opened in place.

### 6.3 A list of arguments, none known

```
out.concat([Sq(a)])
```

The method is handed `[[Sq(a)]]`: one argument, of which nothing
is known. Way 2: `keys [0]`. The method's one parameter is bound.
Today: works since 2026-12-14, by a special case for a structure
written out.

### 6.4 The exact type of an argument, across a call

```
count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)
```

`n - 1` and `acc + 1` each leave a call of `Int`'s method, whose
answer has `type Int` (way 4). The call of `count` hands over two
arguments with `type Int`, meets the instance made for that, and
the checks of `: Int` on its parameters are decided. Today: works,
by field facts and the text. Case `counted`.

### 6.5 The type of an answer, with a declared answer type

```
walk(s: Sq, n: Int): Int => if n == 0 then s.side else walk(s, n - 1)
```

The answer is `s.side` on one path and the call itself on the
other. Way 5: a path that ends in the call itself takes nothing
away, so the answer has `type Int`. The check of `: Int` is made
once and not at every turn. Today: works. Case `walked`.

### 6.6 An answer built from the call's answer

```
sum(n: Int): Int => if n == 0 then 0 else n + sum(n - 1)
```

The answer is `0` or a call of `add` of `Int`. Way 2 gives `type
Int` for both, with no turn more. Today: works. Case `summed`.

### 6.7 One of two types

```
either(n: Int, a: Int) => if n == 0 then Sq(a) else Rect(a, a)
picked(n, a) => either(n, a).side + 1
```

Way 2 at the conditional: `one of [{type: Sq}, {type: Rect}]`.
The read of `.side` is carried into each of the two, and each is
answered. Today: works, by the set on the instance and the
carrying of a use into branches. Cases `either`, `picked`,
`grown`.

### 6.8 A declared type that says less than what is known

```
pick(n: Int, a: Int): Any => if n == 0 then Sq(a) else Rect(a, a)
```

`: Any` is a check, not what is known. The pair read off the
branches is kept. Today: works. Case `checked`.

### 6.9 Arguments that change places in a loop

```
pick(n: Int, a, b) => if n == 0 then a else pick(n - 1, b, a)
swapped(n, a) => pick(n, value.typed(a, Int), Sq(a))
```

The first call hands over `Int` then `Sq`; the call inside hands
over `Sq` then `Int`. Way 5: the join of each place is `one of
[{type: Int}, {type: Sq}]`, and the next turn hands over the
same. Today: works. Case `swapped`.

### 6.10 An answer with one entry known: a method bound to a value

```
out.concat(x)        with out an Array, not known
```

The lookup leaves `{bound: <concat of Array>, self: out}`. Way 2
on that structure: `keys [bound, self]`, `entry bound <the
function>`, `entry self {type: Array}`. Way 4: the instance of the
lookup gives that pair for its answer. The call of the method is
then made knowing the function, and `concat` is opened.

Today: **does not work.** The answer is not a known value, nothing
says an entry of it, and the method goes on as not known. This is
the first thing to build in the form.

### 6.11 A list built in a loop: its type

```
build(n: Int, a: Int, out) => if n == 0 then out else build(n - 1, a, out.concat([Sq(a)]))
shown(a, b) => … build(b, a, []) …
```

The first call hands over `[]`, with `type Array`. With 6.10,
`out.concat(…)` has `type Array`. Way 5: the call inside hands
over `type Array`, the same as the first, and the loop's answer
has `type Array`.

Today: works for the first call only. Inside the loop the method
is not opened (6.10). Case `built`.

### 6.12 A list built in a loop: what its items are

The same program. `[]` is an empty structure. `[Sq(a)]` has `items
{type: Sq}` (way 2: every entry of a structure written out has
it). `concat(x, y)` leaves a structure made of the entries of
both, so its answer has the join of the two `items`; the join with
an empty structure keeps the other side's. Way 5: `out` has
`items {type: Sq}` at every turn.

This needs one rule that is not general: what the entries of a
joined structure are, read off the kernel primitive that joins
two. It is a rule by head, as in way 2.

Today: **does not work.** Nothing says what an item is.

### 6.13 A read by place, the place not known

```
total(xs, i: Int, acc: Int): Int => if i == xs.length then acc else total(xs, i + 1, acc + xs[i].side)
```

With 6.12, `xs` has `items {type: Sq}`. Way 2: `xs[i]` has `type
Sq`. `.side` is looked up in `Sq` while specializing, and the read
left is a read of one entry by a known key.

A second form: `[Sq(a), Rect(a, a)][b]`, the list written out and
`b` not known. Way 2: `one of` the two entries' pairs, as 6.7.

Today: the first form **does not work**; the second works where
the list is in view.

### 6.14 The function a loop applies

```
xs.map(x => Sq(x)).reduce((acc, s) => acc + s.side, 0)
```

The function is handed to a loop that hands it on unchanged at
every turn. It is known at the first call and the call inside
hands over the same. Way 5 with nothing to join: the loop is made
knowing the function, and the function is opened in the loop's
body. With 6.12 its parameter `s` has `type Sq`.

Today: works where the list is written out (a figure is in
`conforming-type.md` §25.4). Not measured for a list built in a
loop.

### 6.15 A condition learnt on a path

```
if n == 0 then … n … else …
if i < count(xs) then xs[i] else …
```

Way 3. In the first branch `n` has `same 0`: a use of `n` there is
a use of `0`. In the second program `i` has `holds (i <
count(xs))` inside the branch, and a check of the same condition
there is decided.

Today: works for a condition met again with the same content. The
form changes how it is said, not what is decided.

### 6.16 Two expressions with the same content

```
((a, b) => if a + b == k then (if b + a == k then 1 else 2) else 3)(far(x), far(x))
```

No fact is needed: the two expressions left have one content, and
the kernel joins equal expressions. Way 1. Today: works
(`next/ext/deep-walks.test.ts`).

### 6.17 A structure that grows without the loop needing it

```
build(n, out) => if n == 0 then out else build(n - 1, [n])
```

Each turn hands over a new list holding a new unknown. With the
form, each has the same pair: `keys [0]`. The call inside meets
the instance. Today: works, by a rule written for this case
(`conforming-type.md` §25.5). Case `handed on`. In the form the
rule is the bound of §3.3 and nothing more.

### 6.18 A counter under a condition not decided

A lookup of a name in a type walks the members by a counter. The
members, the name and the counter are all known; only a condition
outside the walk is not decided. Nothing of §3 is needed: the walk
is evaluated. Today: works since 2026-12-14. It is listed because
it is the commonest reason a lookup stays in a function made, and
it is not knowledge.

### 6.19 Not analysed here

- The parser engine: traced on 2026-12-15, in 6.20.
- A refinement type (`Int where x > 0`) as `holds`: the check is
  a condition over the value, so 6.15 should cover it. Not traced.
- What a capability answers, and a cell filled later: nothing is
  known of either, and nothing here changes that.

### 6.20 The parser engine, traced 2026-12-15

The program is case `float` of `next/ext/experiments.cases.ts`: the
engine (`next/ext/lib/engine.alg`) over the grammar of a
floating-point literal. Over its seven arguments the program takes
3,440 steps, the function made 1,291, and the scanner written by
hand 398. `specialize` makes 23 instances in 1,650 steps.

What works. The grammar is known and the text is not, and the
engine's context holds both: it is handed on known in part at every
call (6.2). Every test of a form's kind is decided, and no rule is
looked up when the function made runs.

What is lost is in three places. Each has a case cut from the
engine that shows it alone. The figures are steps over the case's
arguments: the program, the function made, the one by hand.

1. **A result of one of two shapes, with parts not known, is not
   opened by its reader.** A terminal gives `{rs: {h: …, t: []},
   far: -1}` where it reads and `{rs: [], far: at}` where it does
   not. The function made keeps the choice as a value and reads
   `rs`, `far`, `count(rs)` and `rs.h.end` from it with `get`.
   The reader is not carried into the two branches, where every
   one of those reads is known. This is 6.7 with structures in
   place of types. Case `into_branches` is on par because both of
   its results are known whole. The rest of the reader's cost
   should follow from it, and that is not shown yet: `link`,
   `fronted` and `as_seq_each` are loops over a list that holds
   one result or none, and stay loops.
   Case `one_or_none`: 47, 42, 20.
   Built in part 2026-12-15: a read by a known key, or a count,
   of a choice between two structures written is the choice
   between what each holds there (`carriedIn`,
   `next/kernel/machine.ts`). Now `one_or_none` 47, 19, 20 and
   `float` 3,440, 1,011, 398. Not built: the same where the
   choice is what a call of an instance gives. That is what
   `gate_then_test` still shows, at 96 against 71.
   Tried 2026-12-15 and not merged (branch
   `claude/instance-answer-opened`): an instance's answer that is
   a structure written, or a choice between such, written at the
   call with what the call hands over (`sent`). Measured, steps
   of what is made: `gate_then_test` 96 to 88, `arithmetic`
   23,097 to 22,682, `float` 1,011 to 1,061. Three things were
   found on the way.
   - With answers written at the call, `arithmetic` ran without
     end. A value put off keeps the calls open where it was
     written and not the count of conditions not decided there.
     Evaluated later under a lower count, a function's call to
     itself is opened again and not left as a call. Keeping the
     count with the value ends it, and costs `float` about 100
     steps alone: calls that were opened are now left as calls.
     The fault is in the tree as merged; no case there reaches it.
   - `substitute` leaves a value put off as it is. One already
     evaluated may hold an unknown of the instance, which then
     reaches the caller's body and the function made gives no
     value. A part is to be written looking through such values.
   - A call replaced by its answer is no longer a call to ask:
     what every entry of the answer carries, and what the
     instance gives, are asked of a call of an instance.
   A step count is to be read only beside the test that the three
   answer alike: two figures were first reported from a function
   that gave no value.
2. **A fact does not reach an instance inside an instance.** The
   gate of an optional form tests the first byte against the
   form's set, then reads the form, whose terminal makes the same
   test. The body that makes the second test is two instances
   down (`read`, then `sequence`). A question is recorded on the
   innermost instance being made (`asked`, `next/kernel/machine.ts`).
   The instance of `read` records nothing, so no instance of it is
   made knowing the gate's fact, and the test is made twice. This
   is 6.15 across 11.4. Where the test is in the body of the
   instance called, it is decided: the same case without `as_seq`
   around `sequence` is made in 90 steps against 71 by hand.
   Case `gate_then_test`: 337, 160, 71.
   Built 2026-12-15: what an instance called asked is asked by
   the body that calls it. Three things kept the fact from the
   engine beside that. A fact a side of a conditional learnt and
   used counted as something the value around the conditional
   rests on, so that value was evaluated again knowing nothing.
   Bits longer than 64 were one content only where they were one
   object, and the gate's set and the terminal's are two. A value
   written in the caller that was also an argument was said by
   the argument's place alone. Now: `gate_then_test` 337, 96, 71,
   and `float` 3,440, 1,235, 398.
3. **A condition of two parts is not learnt where a use is carried
   into its branches.** A terminal is handed `n = if has(set, b)
   then 1 else -1` and tests `n < 0`. The test is carried into the
   branches of `n` and decided. What is left in the first branch
   still holds `if has(set, b) then 1 else -1`, and `has` is `b >=
   0 && …`, a choice itself. 6.15, small.
   Case `chosen_twice`: 34, 25, 24.
   Built 2026-12-15: an argument of a primitive that is a choice
   on a condition decided where it is met is the side chosen
   (`carriedIn`). Now `chosen_twice` 34, 23, 24. `float` does
   not move.

Not found in the engine: a type question, an `items` question, or
a list built in a loop that is read by place. Cases 6.3 to 6.14
are not met by this grammar.

## 7. Limits and risks

1. **What is written into a node must be true wherever the node
   is used.** A branch's condition is not (§4, way 3). If one is
   written into a node by mistake, a function made is wrong, not
   slow. The two stores are kept apart in the code for that
   reason, and a test holds each.
2. **Too fine a pair makes an instance for every call.** Two
   calls meet one instance only where their pairs are the same.
   `holds` and `same` over expressions that differ at every turn
   would never be the same. So at a call (§4, way 4) an item
   `holds` or `same` over an expression that is not a parameter of
   the caller's instance or a known value is dropped.
3. **`items` rests on a rule for each primitive that makes a
   structure from others.** There are few: the join of two, a
   slice, an entry put. A primitive without a rule gives no
   `items`, which is safe and says less.
4. **Fields on an expression left cost memory and a read.** Every
   node gains a slot. The read is a map lookup where there are
   fields and one test where there are none. Not measured.
5. **The move of the five forms is large.** Each has tests that
   hold its behaviour. The order of §8 moves one at a time and
   keeps every test as it is.
6. **The ideal of §1, 2 is not reached.** A conclusion such as
   `items` is not a restatement of the expression: it is proved of
   a loop by its turns. The form marks which items are read off a
   node and which are held by a loop, so the gap is in view.

## 8. The order of building

Each its own pull request, each with a case and its figure.

1. **The form, and an expression left has fields.** `type` is
   read of fields first. No behaviour changes; the figures stay.
2. **`entry` of an answer** (6.10), then the type of a list built
   in a loop (6.11). Measured on case `built`.
3. **What an instance gives, as a pair.** The map of fields on the
   instance becomes the pair. Cases `counted`, `walked`, `summed`,
   `either`, `picked`, `grown`, `checked`, `swapped` hold as they
   are.
4. **A structure known in part, as `keys` and `entry`.** The table
   of copies goes. Case `handed on` holds.
5. **Which instance a call meets, by sameness of pairs.** The text
   goes.
6. **`items`** (6.12, 6.13), with the rule for the join of two.
   Measured on case `built`.
7. **Facts on a path, as `same` and `holds`** (6.15).
8. **The parser engine traced** against §6, and what it shows
   added as cases.

Steps 2 and 6 are the ones that should move a figure. Steps 3 to
5 and 7 remove code and should move none.

**Where the building stands, 2026-12-17.** Steps 2, 6 and 8 are
built, on the model of §11.2. Steps 3, 4, 5 and 7 are deferred by the maintainer's word of
2026-12-15: "The immediate objective is to implement the minimum
functionality that helps Allegro progress. Adding recursion
transforms that do not improve test performance will not do that",
and, of cases, "let's hold off until cases arise". A step is taken
up when a case asks for it. The same day's word on what is built:
"we need to be strict about what forms are handled and throw
exceptions for any cases that don't match. We do need test cases to
match each handled case." Backlog: B-224 (the knowledge plan's
deferred steps), and B-225 (a value put off does not keep the count
of conditions not decided where it was written) for the fault of
§6.20.

## 9. Asks

1. **Is the expression left the first statement of what is known,
   with `type` and `knowledge` as conclusions read off it and
   written into its fields (§3.1, §4)?** Recommended: yes.
2. **Are the seven items of §3.2 the form, and no others until a
   case needs one?** Recommended: yes.
3. **Does a fact learnt on a path stay out of the node, held for
   the branch in the same form (§4, way 3)?** Recommended: yes. It
   is the one place the proposal does not put a fact in a node.
4. **Are the bounds of §3.3 right: four in `one of`, four deep,
   dropped when over?** Recommended: yes, as today's.
5. **Is `knowledge` a field a program can read, as `type` is, or
   the kernel's alone for now?** Recommended: the kernel's alone
   until the form has held through step 6. A field programs read
   is a promise about its shape.
6. **Is the order of §8 right, with `entry` of an answer first?**
   Recommended: yes.
7. **Is the parser engine traced before step 1, or at step 8?**
   Recommended: at step 8. Steps 1 to 6 are needed by case `built`
   whatever it shows.
8. **Are the terms of §10 ratified or struck?**

## 10. Terms introduced

- **Pair**: the `type` and the `knowledge` of one value, taken
  together.
- **Item**: one entry of the `knowledge` list; one of the seven
  kinds of §3.2.
- **Read off a node**: found from the head of an expression left
  and what is known of its parts, true wherever the node is used.
- **Held for a branch**: known only under a condition not
  decided, and dropped on leaving it.

## 11. Ruled and revised, 2026-12-14

### 11.1 Ruled

The maintainer, on the asks of §9:

- Asks 1, 2 and 6: yes.
- Ask 4: the bounds stand for now. They may be adjusted, or
  replaced by a bound for each case.
- Ask 5: the kernel's alone for now, changed if a use is found.
- Ask 7: the parser engine is traced last.
- Ask 8: the four terms are ratified.
- Ask 3 is open: §11.3 answers the question asked of it.

### 11.2 Revised: knowledge is a memo of questions asked

The maintainer's comments on §7 correct the draft in one way that
runs through it. §3 and §4 read as if `knowledge` were filled in
as expressions are made. It is not. **Nothing is found until a
consuming expression asks.** The expression left is the record;
`knowledge` on a node is the memo of the questions that were
asked of that node and what each answered.

- **The questions are a fixed, small set.** What is its type?
  What are its keys? What is its entry under `k`? What do all its
  entries have in common? Is this condition true of it? Is it the
  same as this? The items of §3.2 are the forms an answer takes.
- **A question is answered by the head of the node**, from one
  table: for each head, how the answer follows from the answers
  of the parts. The table is the whole of the rules. No primitive
  sets anything.
- **A field's value is read where the field is written.** The
  type of a value a writer was applied to is read at the writer's
  node. It is not copied into `knowledge` of anything.
- **A test follows.** With the memo off, every question is
  answered again from the expression. A function made with the
  memo off is the function made with it on. That holds the memo
  to the expression, and is run over the cases.

This replaces way 2 of §4 as worded, risk 3 of §7 and risk 6 of
§7. `items` is not set by the primitives that make a structure.
It is the answer to "what do all its entries have in common",
asked of a node. The table says, for each primitive that makes a
structure from others, where the entries of its result come from:

| Head | The entries of the result |
|---|---|
| a structure written out | the entries written |
| the join of two | the entries of the first and of the second |
| a slice | some of the entries of what is sliced |
| an entry put | the entries of the first, and what is put |
| a conditional not decided | the entries of one branch or of the other |
| a call of an instance | asked of what the instance left, in its terms |
| a parameter of an instance | asked of the call the instance was made for |

One such row for a head serves every question about all entries,
not only their type.

### 11.3 Where a branch's facts are held

Asked on ask 3: is the branch a subnode of the same expression,
with the facts in that node?

**The fact is already a node of the expression.** A conditional
not decided is left as one node with three parts: the condition
and the two branches. The condition is the fact. It is true
throughout the second part and false throughout the third.
Nothing is copied.

**What cannot hold it is a node inside the branch.** Inside `if n
== 0 then f(n) else g(n)`, the `n` of the first branch and the
`n` of the second are one node. Two expressions of the same
content are joined, so a part of a branch may also be a part of
something outside it. A conclusion drawn from the condition is
true of the branch, and not of the nodes in it.

**So the memo goes on the branch's place in the conditional.**
The conditional's node has a memo for its second part and one for
its third. "Under this condition, what is the type of `n`?" is
answered from the condition and kept there. While a branch is
evaluated, the kernel holds the list of the conditionals it is
inside and which part of each: that list is what "in force"
means, and it holds references to nodes and no facts of its own.

Ask 3, restated: **is that right — the condition's node is the
fact, the memo is on the branch's place in the conditional, and
the kernel holds only the list of branches it is inside?**

### 11.4 Which instance a call meets: by what the body asked

Way 4 of §4 said a call hands over the whole pair and meets the
instance made for the same pair. That is wrong, and the kernel
does better today. Revised:

- An instance is first made knowing nothing. Its body is
  evaluated, and **what it asks of each parameter is recorded.**
- A call is matched on the answers to those questions alone. What
  the call knows beyond them cannot change the body, and is not
  looked at.
- Where the call knows an answer the body asked for, an instance
  is made beside the first, knowing it.

This answers the maintainer's point on risk 2. A call that knows
more than an instance needs meets that instance: the surplus is
never asked. Two calls that know different things meet one
instance where the body asked about neither difference.

More instances are not only memory. Three examples:

1. **A loop closes only by meeting itself.** The call a function
   makes to itself becomes a loop when it meets the instance
   whose body is open. Where it never does, there is no loop:
   each turn makes the next. `build(n, out) => if n == 0 then out
   else build(n - 1, [n])` made 1,235 instances and spent 100,000
   steps without making a function
   (`docs/records/book-pass/conforming-type.md` §25.5).
2. **A fact that moves each turn.** `walk(i) => … walk(i + 1)`
   under `if i < k`. If the instance is made knowing "`i < k`"
   said of the caller's expression, the next call knows "`i + 1 <
   k`", then "`i + 2 < k`". No two are the same. The question the
   body asks is "is my parameter less than `k`", and the answer
   is yes each turn: asked that way, one instance serves.
3. **Each instance is written out.** Case `built` made 117
   instances and wrote 9,366 parts before today's changes. The
   steps allowed for a specialization are spent on making them.

What stays open is the maintainer's harder case: two instances
that overlap, neither knowing all the other does, where part of
the work could be shared. Nothing here shares it. Each is made
whole. Whether that costs enough to matter is not measured.

### 11.5 Asks

1. **Is §11.2 the model: nothing found until asked, a fixed set
   of questions, one table by head, `knowledge` as the memo, and
   the test with the memo off?** Recommended: yes.
2. **Is §11.3 right for a branch's facts?** Recommended: yes.
3. **Is §11.4 right: a call is matched on what the body asked,
   and overlapping instances are left as they are until
   measured?** Recommended: yes.

### 11.6 Terms introduced

- **Question**: one of the fixed set of things asked of a node
  (§11.2). An item is the form of its answer.
- **Table**: for each head of a node, how the answer to each
  question follows from the answers of the node's parts.

### 11.7 Ruled, 2026-12-14

The maintainer: "All three asks approved, both terms ratified -
merge and proceed". The three asks of §11.5 stand as recommended,
and the terms of §11.6 are ratified. Building starts with the
entry of an answer (§8, step 2, on the model of §11.2).
