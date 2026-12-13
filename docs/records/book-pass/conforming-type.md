# The conforming type, and the list of exact types — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-08. This is part
3 of `docs/records/book-pass/claim-knowledge.md` §4, and step 4 of
the order of `docs/records/book-pass/generic-types.md` §8. A
proposal, ruled the same day (§9). The first step of its order is
built: §11. What it says of the kernel was read in
`next/kernel/machine.ts` on 2026-12-08.

## 1. The outcome wanted

A function with types, specialized, finds its methods without a
search wherever the path can know the type, and says what it
assumed wherever it could not.

Three cases are not served today:

- a value whose type the path knows only to conform to `T`;
- a value that is one of several exact types, by a choice on data
  not known;
- a collection whose elements are of one exact type, or of a few.

The maintainer's direction, which this proposal takes as given
(`claim-knowledge.md` §8, `generic-types.md` §4 and §8):

- one mechanism in the kernel for a value that is one of several
  exact types and for a collection whose elements are;
- several exact types at one place are specialized case by case;
- a test for the exact type and a record of overrides are
  combined, and each is measured;
- the hypothesis: every exact type is found on a path from an
  entry, so early specialization may add nothing;
- the facts of a path are bounded, the bound set by tests, and
  what is dropped is a strategy to define;
- a recursive call does not forget what is known of types;
- controls and facts are an annotation layer that never changes
  an answer;
- code specialized on "no other type" says what it assumed, and
  is specialized again from kept source at a later phase.

## 2. What is there

**How an exact type is known today.** Only by its shape. A value
with a type written on it in view is the expression "the writer
applied to a value and a type". `carried` of that expression reads
the type back. Nothing else is known of a field: a value that is
not known, and is not that expression, has no fact about what it
carries.

**What a path learns.** A fact is an expression's key and a
value. The path learns:

- that a whole condition is true, or false;
- that an expression equals a value written out, from `same` on
  the true side. This rule is off wherever a field is registered,
  so it is off in the standard language;
- nothing from "this or that". An `||` is a choice whose second
  branch is not a truth, so only the whole is learned.

**A choice on a condition not known** specializes both branches,
each knowing the condition its way. A read pushed onto a choice
whose branches are known goes into both. So a value that is one of
two types by an `if` in view is already handled, by shape.

**An instance of a function** is made for what is known of its
arguments, and for the facts its body looked up. A recursive call
keeps a value made during the specialization only where it equals
what the open call was given.

**Not there:**

- a fact about a field of a value that is not known;
- a fact that a value is one of several;
- anything known of the elements of a structure that is not
  present entry by entry;
- a choice the specializer writes that the source did not;
- a count of the instances made, reported: the kernel keeps it and
  does not say it;
- a program specialized from its entry. Only the primitive
  `specialize` and a function made inside a body begin one
  (`docs/records/book-pass/one-evaluation-proposal.md` §14 to
  §17).

## 3. The mechanism: a field fact

**One new sort of fact.** Of an expression that is not known, the
path may hold: *its field `f` is one of these values*. The list is
short. A list of one is an exact type.

**One more for a collection.** Of an expression that is not known,
the path may hold: *the field `f` of each of its elements is one
of these values*.

That is the whole of what the kernel learns to carry. The kernel
does not know what a type is: it knows a registered field and a
list of values.

**Two values of a field are told apart as the field says.** A type
is known by its name, and `Box[Int]` written twice is two
structures of one name (`generic-types.md` §13). So the kernel
cannot compare two types by what they hold. The registration of a
field gives the function that says whether two of its values are
one: for `type`, that their names are equal. See the asks.

### 3.1 Where a field fact comes from

| Where | What is learned |
|---|---|
| a value made in view | its type, as today |
| an argument at a call | the instance's parameter has the fact the argument had |
| a choice whose branches each know the field | the two lists as one |
| a read by place from a collection with an element fact | that list |
| an array written out | an element fact: the types of its items |
| a test for the type, on its true side | a list of one |
| the same test, on its false side | the list without that one |
| a claim that the value conforms to `T` | see §4 |

**Not learned, until type variables** (step 5 of the order): what
`map` gives. Its function's answer has a type the method cannot
say.

**An effect's answer** has no field fact. The maintainer's reading
is that the code under an effect makes values of exact types from
plain data; then the fact comes from that code, where it is in
view. Where it is host code, nothing is known.

### 3.2 What a field fact is used for

**A read of the field.** Where the path holds a list of one, the
read is that value. The search for a method then runs while
specializing, as it does today for a value made in view.

**Case by case.** Where the list is longer, the specializer writes
a choice the source did not: a test of the field against each
value but the last, and the rest of the body specialized once for
each. The last case has no test.

- The split is made where the field is first read, and covers
  what follows in that function's body.
- It is made only for a list no longer than a bound. Over the
  bound, nothing is split and the search stays.
- A loop over a collection with an element fact is the same split
  inside the function the loop applies. For one type there is one
  case and no test.

**The size.** A function that reads the fields of `k` values, each
one of `n` types, has `n` to the `k` cases at worst. The bound on
a list, and the budget `specialize` has, are what holds it. It is
the first thing to measure.

## 4. A conforming type

A claim that a value conforms to `T` gives no list by itself. Two
ways give one, and the maintainer ruled they are combined.

**The exact types of a program.** While specializing from the
entries, the specializer records each value a field was written
with. For `type` that is every type a value was made of. Call it
the program's exact types.

- A value that conforms to `T` is then one of the program's exact
  types that conform to `T`. That is a list, and §3.2 applies.
- The list is complete only where every entry was specialized to
  its end, and no value's type came from where the specializer
  could not see.

**The record of overrides.** Of that list, the types that hold
their own method under one symbol are few: most hold the one they
drew. Cases with one method are one case. So where no type of the
list overrides `add`, there is one case and no test, however long
the list.

**The test for the exact type.** Where the list is not complete,
or is over the bound, the specializer may still write one test,
for the type the claim names, with the search as the other case.

**What is assumed is said.** Code specialized on a list taken from
the program's exact types carries that list as what it assumed. A
later phase that brings a type the list does not hold, at
deployment or at launch, finds the assumption broken, and
specializes that function again from its source, which is kept.

Building the later phases is the acceptance stream's, in
`next/launch/`. This proposal builds the record of what was
assumed, and a function that checks it against a list of types.

## 5. Bounds, and what is dropped

- **A list has a bound.** Proposed to start at 4 and be set by
  tests.
- **Field facts do not make the instances endless.** Every list
  is drawn from the program's exact types, which are finitely
  many. So a recursive call may keep them, as the maintainer
  prefers.
- **The facts of a path have a bound**, set by tests. Proposed
  order of what goes first where it is reached:
  1. a fact about an expression the rest of the body cannot read;
  2. a truth of a whole condition, the oldest first;
  3. the longest list, which becomes "not known";
  4. a list of one, last.
- Each drop is counted, so a test can say what a bound cost.

## 6. An annotation layer

A control or a fact written beside the code never changes an
answer. It may only let the specializer decide sooner. Three are
in view:

- a fact that a value is of an exact type, which the specializer
  checks where it can and tests where it cannot;
- a bound for one function's lists;
- a mark that a function is to be specialized at an entry.

A claim left undecided in what is exported is reported, so that an
assistant can look for the smallest fact that decides it. None of
this is built by this proposal: it says only that the mechanism
leaves room for it.

## 7. What to measure

For each step: the steps of a call as written, specialized and by
hand; the steps `specialize` took; the parts of what was made; the
instances made.

**The hypothesis, three ways.** One program is specialized early
only, from its entries only, and both. Each reports the steps
`specialize` took, the steps of the run, and the size of what was
made.

This needs a program specialized from its entry, which is not
built and was ruled to belong to a later build. Proposed: a
harness in the tests of `next/ext/`, which specializes the
function a program's text binds as its entry. It is a measuring
tool and no feature of a build.

**The three figures of `generic-types.md` §7**, which wait on
this: the types a program makes; the instances of a function over
a collection; a loop over an array of one exact type and of two.

## 8. The order of building

Each its own pull request.

1. **The counts.** `specialize` reports the instances it made.
   The harness of §7, and the three-way measure on programs as
   they are today. This tests the hypothesis before anything is
   added.
2. **A field fact of one value, across a call.** The exact type
   of a parameter, from its argument. The registration says when
   two values of a field are one.
3. **Lists.** The choice with a field known in each branch; the
   split, with its bound; the test's two sides.
4. **Element facts.** An array written out; a read by place; the
   function a loop applies.
5. **The program's exact types, and overrides.** The conforming
   type as a list; one case where no type overrides; what was
   assumed, recorded and checked.
6. **The bound on a path's facts**, and the order of dropping,
   by tests.

Step 1 may show that specializing from the entries finds every
exact type in the programs there are. Then steps 5 and 6 shrink:
a conforming type is met only at an effect.

## 9. Asks

All eight were approved by the maintainer on 2026-12-08, in
conversation ("All eight approved"). They stand as written, and
the four terms of §10 are ratified.

1. **One mechanism: the field fact of §3**, a list of values for
   a field of a value not known, and the same for each element.
   Recommended.
2. **The registration of a field says when two of its values are
   one.** For `type`: equal names. Recommended. The other course
   is that the standard language keeps one structure for each
   type name, which `Array[Int]` and `Box[Int]` do not do today.
3. **The bound on a list starts at 4**, and tests set it.
4. **The order of dropping of §5.**
5. **The record of what was assumed is built here; the phases
   that check it later are the acceptance stream's.**
6. **A harness in the tests of `next/ext/` that specializes a
   program from its entry**, to measure with. It is no feature of
   a build.
7. **The order of §8**, with the counts and the three-way measure
   first.
8. **Ratify or strike the terms of §10.**

## 10. Terms introduced

- **Field fact** — what a path knows of a value that is not
  known: that a field it carries is one of a list of values.
- **Element fact** — the same, of each element of a collection
  that is not known.
- **Exact types of a program** — the types a value was made of on
  the paths from the program's entries.
- **Case split** — a choice the specializer writes that the
  source did not: a test of a field against each value of a list,
  and the body specialized for each.

## 11. Built, 2026-12-08: the counts, and the three-way measure

The first step of §8.

**The counts.** An evaluation that specialized says what every
`specialize` in it took together (`Result.specializing` in
`next/kernel/interface.ts`, and the same on what a run gives in
`next/ext/run.ts`):

- `calls`: the specializations asked for, not counting one begun
  inside another;
- `steps`: what they spent;
- `instances`: the specialized instances made;
- `parts`: the expressions left in the functions made, each
  counted once. A value held in what is left is walked too, so a
  type held there adds the functions of its members.

**The harness** is `next/ext/standard/entries.test.ts`. A program
is a list of lines and an entry. The entry stands for the code
under an effect: it is handed two values nothing is known of,
writes the type `Int` on each, and calls the program. Four texts
are made:

- *written*: the lines as they are;
- *early*: each function specialized by itself where it is bound,
  knowing nothing, before any that calls it;
- *entry*: the lines as they are, and the entry specialized;
- *both*: early, and then the entry specialized.

### 11.1 Measured

Three programs: numbers (a function with types that calls
another), shapes (a type defined, a value made and read), arrays
(an array written out with items not known, handed to a function
that claims its elements).

Steps for one call, over a function that hands back its argument:

| | written | early | entry | both |
|---|---|---|---|---|
| numbers | 611 | no answer | 21 | no answer |
| shapes | 1,355 | 21 | 21 | 21 |
| arrays | 1,124 | no answer | 20 | no answer |

What `specialize` took:

| | steps | instances | parts |
|---|---|---|---|
| numbers, entry | 6,612 | 80 | 33 or 34 |
| shapes, entry | 7,365 | 92 | 34 |
| arrays, entry | 5,266 | 64 | 33 or 34 |
| shapes, early | 32,395 | 299 | 22,026 |
| shapes, both | 32,434 | 299 | 22,099 |
| numbers, early | over 109,000, and no function | | |
| arrays, early | over 110,000, and no function | | |

The parts of one program differed by one between two runs. The
cause is not looked for.

### 11.2 What it shows

- **From the entry alone, each program is specialized whole.**
  About 21 steps a call, which is a thirtieth to a sixtieth of the
  code as written, for 5,000 to 7,400 steps of `specialize`.
- **Early added nothing where it worked.** Shapes took the same 21
  steps a call each way. Early cost four times the steps of
  `specialize` and left 650 times the parts.
- **Early broke two of three.** See the fault below.

For these three programs the maintainer's hypothesis holds: every
exact type was found on the path from the entry, and specializing
early improved nothing. Three small programs do not settle it.
None has a value of several types, a collection of several, or a
recursive function: those are where it was said it may fail
(`claim-knowledge.md` §8).

### 11.3 A fault found

**A function that calls a function already specialized, made of
one with types, does not fit its budget.** The smallest case:

    add(a: Int, b: Int): Int => a + b
    fadd = spec(add)
    once(a, b) => fadd(a, b)
    f = spec(once)

`spec(add)` takes about 9,000 steps. `spec(once)` does not end in
100,000. Given 3,000,000 it ends, in 543,000 steps, and leaves
466,000 parts. With `add` written with no types it takes 9,500. So
it is growth, and not a search without end.

It is not mended here. The cause is not looked for yet. Two tests
of the harness hold what is hoped for, as tests to do.

It matters for the phases after the first: code specialized once
and specialized again at deployment or at launch (§4) is this
case.

### 11.4 Asks

Both were approved by the maintainer on 2026-12-08, in
conversation ("Both approved"). The fault of §11.3 is mended
next, before step 2 of §8.

1. **Is the fault of §11.3 mended next**, before step 2 of §8?
   Recommended. A later phase that specializes again what was
   specialized needs it, and the cause may bear on how a field
   fact crosses a call.
2. **More programs for the measure**: one with a value of two
   types by a choice, one with an array of two types, one with a
   recursive function. Proposed to be added with the steps that
   build what each needs (steps 3 and 4), and the recursive one
   with the mend.

## 12. Mended, 2026-12-08: a function over one already specialized

The fault of §11.3 is mended. A function that calls a function
already specialized now fits its budget. The measure has a fourth
program, with a function that calls itself.

### 12.1 The cause

A function that `specialize` makes is a block around a body. The
block binds each specialized instance to a name. The body and the
instances call the instances by those names.

When another specialization opens that function, it evaluates the
block. A call met while specializing is opened where it is met,
unless its function is being opened already. An instance was not
being opened, so each call of an instance opened the instance's
body again. That happened under conditions not decided as well.
The instances call one another, so one body was written in again
along each way that leads to it. An instance that calls itself was
then made anew: once knowing nothing, and once for each knowledge.

Nothing new was known at any of those calls. The work was done
again, and what it left was many times larger.

### 12.2 The mend

All of it is in `next/kernel/machine.ts`.

1. **A call of a written instance, under a condition not decided,
   is not opened where it is met.** It goes the way a call of a
   function being opened goes (`specializedFor`). Under a decided
   condition it is opened as before, as a run would open it.
2. **The call stays a call where it knows nothing more.** That is:
   it knows no argument, and no fact in force is about anything
   the instance's body looks up that the instance was not made
   knowing. Each written instance keeps that list (`writtenAsks`).
   Where the call does know more, an instance is made for it, as
   before.
3. **The mark follows a copy.** A written instance is copied when
   it is tied to its block, and when a second specialization
   writes it out again under a name. A copy is still a written
   instance (`isWrittenInstance`). Without this, the third
   function over one that calls itself took 583,000 steps.
4. **A block of written instances is the whole function's to
   write out**, whichever body evaluated it. An instance holds
   nothing of the body it is evaluated in. Without this, a call
   that stays a call can be read from another body, and the kernel
   faults: one test of `next/ext/specialize.test.ts` showed it. A
   block with an instance that holds an unknown of a body around
   it stays that body's.

### 12.3 Measured

The smallest case of §11.3, steps of `specialize` and parts left:

| | Before | After |
|---|---|---|
| `spec(add)` | 9,235 steps, 6,620 parts | 9,068 steps, 6,455 parts |
| `spec(once)`, over it | 545,000 steps, 459,000 parts | 3,511 steps, 2,623 parts |

Four functions, each over the one before, the last an entry that
gives its arguments their types: 9,068, 16,167, 13,939 and 338
steps. Before, the second did not end in 100,000.

A function that calls itself, a function over it, and an entry
over that: 18,090 steps, then 12,734, then 3,128.

The measure of §11.1, steps a call, and the steps all the
specializations of the text took:

| Program | Written | From its entry | Early | Early, steps to specialize |
|---|---|---|---|---|
| numbers | 611 | 21 | 21 | 45,207 |
| shapes | 1,355 | 21 | 21 | 32,395 |
| arrays | 1,124 | 20 | 20 | 52,181 |
| counted | 771 | 345 | 199 | 37,780 |

"Counted" is the new program:

    count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)
    main(a: Int, b: Int): Int => count(b, a)

Early and then from the entry gives the same steps a call as early
alone, for every program.

From its entry, shapes and arrays now leave 47 parts where they
left 33 or 34. Their steps a call are as they were. The cause was
not looked for.

### 12.4 What it shows

- **Specializing early now answers for every program.** For three
  of the four it reaches the steps a call that the entry reaches.
  It takes five to ten times the steps to specialize: each level
  does part of the work again.
- **A function that calls itself is specialized poorly from its
  entry.** 345 steps a call of 771, and 5,225 parts left. Each
  turn checks the claims of its parameters again: the type of
  `n - 1` is not known to the instance the turn calls. Specialized
  early it takes 199. Why early does better was not looked for.
  This is a case for steps 2 to 4 of §8, and is not mended here.
- **Where a call does know more, the instance's body is evaluated
  again**: once knowing nothing, then once for the knowledge. The
  second of four levels takes 16,167 steps where the first took
  9,068. It fits, and is not mended here.

### 12.5 Tests

Two new tests in `next/ext/standard/specialized.test.ts`: the
smallest case, and the four levels. In
`next/ext/standard/entries.test.ts` the two tests that were to do
(numbers and arrays, specialized early) are tests now, and each
test of a program specialized early also holds its measured steps.
Run with the mend off, both new tests fail, and three of the four
programs specialized early fail. Shapes passes with the mend off,
as it did before.

No condition was weakened. The bounds of a program from its entry
are now said for each program. They are as they were for the three
programs of §11, and wider for counted: half the steps as written,
and 8,000 parts.

### 12.6 Asks

Both were approved by the maintainer on 2026-12-08, in
conversation ("I agree, merge, then step 2, then we'll take
another look at this program"). Three things were said with the
ruling, and are held for after step 2:

- **Instances of a function that calls itself.** The maintainer's
  view: more than one specialized instance of one function should
  be made only when a call is devirtualized and unfolded where it
  is written. Today an instance that knows nothing is made first,
  and one more for each knowledge. A rule is proposed with the
  figures of step 2: an instance is made for the knowledge at the
  call that enters the function from outside, and a call from
  inside goes to it where its knowledge is the same.
- **What an instance gives back.** The maintainer has a simple
  rule in mind for the answer's claim, not complete, that serves
  most practical cases. It is discussed after step 2.
- **A standard way to describe a test of the specializer, and a
  trace.** The maintainer wants to review what the specializer
  does step by step: each test it makes, each action and each
  result, logged while it specializes. A proposal is owed.

1. **Is the recursive program's result from its entry left as a
   finding for steps 2 to 4 of §8**, and not mended before them?
   Recommended. What is missing there is knowledge of a value
   across a call, which those steps build.
2. **Is step 2 of §8 next?** Recommended: a field fact of one
   value across a call.

## 13. Built, 2026-12-08: a field fact of one value, across a call

Step 2 of §8, in part. An instance now knows a field that its
argument carried in view. The gain on a function that calls itself
is small, and §13.3 says why: what unlocks the rest is two things
that were held for after this step.

### 13.1 What is built

All of it is in `next/kernel/machine.ts`.

- **A field fact.** A fact may now say of a value that is not
  known what it carries in a field. It is held with the path's
  other facts, under a key of the value and the field together.
- **Where it comes from.** At a call that goes to a specialized
  instance: an argument that is not known, to which a writer was
  applied in view, carries what the writer wrote. So does an entry
  of a structure made anew, handed over as an argument. The
  standard language hands every call's arguments over in such a
  structure, so the entries are the case that matters.
- **A structure with nothing known but such a field is now known
  in part.** Before, a structure whose entries were all unknown
  was handed over whole, and its shape was lost with it.
- **What the field holds must be a value that was there before
  the specialization**, as an argument that stays known must. A
  type made anew, as `Array[Int]` is where it is written, makes no
  fact yet.
- **Where it is used.** A read of the field (`carried`) of a value
  not known is what the fact says. The instance that knows nothing
  notes that its body read the field, so an instance is made for
  the fact only where the body would use it.

**Not built: the registration saying when two values of a field
are one.** Two facts are one where what they hold is one value.
`Box[Int]` written twice is two values, but a type made anew makes
no fact yet, so no case needs the rule today. It is asked below.

### 13.2 Measured

Steps a call, specialized from the entry:

| Program | Before | With the field fact |
|---|---|---|
| counted (§12.3) | 345 | 267 |
| a shape passed down two turns, types written | 319 | 242 |
| the same, no types written | 563 | 485 |

Numbers, shapes and arrays are as they were, to the step: 21, 21
and 20 steps a call, and the same steps to specialize.

Counted takes 17,000 steps to specialize where it took 11,465.
The instance that knows nothing is still made first, and then one
for the fact.

### 13.3 Why the gain is small

Counted with no types written at all takes 276 steps a call from
its entry (345 with them). So the claims are the small part. The
cost is the search for the methods of `==`, `-` and `+` at each
turn.

In the standard language every operation is a call of one
function of the library, `applied`: `n - 1` is
`applied(sub, [n, 1])`. A function's body is itself reached
through `applied`, so inside any body `applied` is a function
being opened. Under a condition that is not decided, a call of a
function being opened goes to a specialized instance. So `n - 1`,
in the branch of `if n == 0`, is a call of an instance. Even the
`1` is one, with no unknown.

Nothing is known of what an instance gives back. So at the call
`count(n - 1, acc + 1)` neither argument carries a type in view,
and no field fact is made for the turn's own instance. The fact
does cross where a value is handed on as it is: `s` in
`walk(s, n - 1)`.

Two things would unlock it. Both were held for after this step
(§12.6):

- **What an instance gives back.** An instance whose body is
  evaluated, and ends in a value with a field written in view,
  gives a value that carries that field.
- **When a call is unfolded where it is written.** `applied` with
  `sub` is not the open call of `applied` with `count` coming
  round again: what is known of it differs. The simplest rule was
  tried: unfold where the known arguments differ from those of
  every open call of the function. It did not end in the budget of
  100,000 steps, so it wants design and not a patch.

### 13.4 Tests

- `next/ext/standard/specialized.test.ts`, one new test: a shape
  passed down the turns of a function takes 218 steps a call
  specialized, under a bound of 240. With the field fact off it
  takes 261, and the test fails.
- `next/ext/standard/entries.test.ts`: counted from its entry is
  held to four tenths of the steps as written, where it was half.

**One condition is weakened**, and is asked: counted from its
entry may take 20,000 steps to specialize, where every program
was held to 15,000.

### 13.5 Asks

1. **Is counted's bound on the steps to specialize raised to
   20,000?** It takes 17,000, for 78 steps fewer at each call.
   Recommended, until the instance that knows nothing is no longer
   left beside the one made for the fact.
2. **Is the registration's rule for when two values of a field
   are one left until a type made anew makes a fact?**
   Recommended: it has no case today, and it belongs with
   `Array[Int]` and element facts (step 4).
3. **Are the two things of §13.3 taken next, before lists (step
   3)?** Recommended. Without them a field fact does not reach the
   turns of a function that calls itself, and lists would be built
   on knowledge that does not arrive. This is the discussion the
   maintainer set for after step 2.

## 14. Proposed: a trace of the specializer, and a standard test of it

Asked by the maintainer on 2026-12-08: to review what the
specializer does step by step, and a standard way to describe a
test of it. Nothing of this section is built.

### 14.1 Why

§13.3 was found by adding lines to the kernel that print, by
hand, and taking them out again. Four questions were asked of it,
and each is a question a reviewer would ask too:

- Which calls went to a specialized instance, and what did each
  hand over?
- Which knowledge applied at the call, and which instance was
  chosen or made?
- Which reads of a field found a fact, and which found none?
- Which calls of a function being opened were met, and under how
  many conditions not decided?

### 14.2 What the kernel tells

The kernel already tells a host what it does, one thing at a time
(`Kernel.observe`): a branch and the side taken, a call opened, a
claim and its outcome, an effect, a refutation. Each names the
part of the program it is about and the place it was written at.

The trace adds what is particular to specializing:

| Told | Says |
|---|---|
| a call left as a call | the function, and why: nothing is known, or it is an instance that knows nothing more |
| a call sent to an instance | the function; each argument as known, not known, or known in part; the field facts and the facts that apply |
| an instance made | its number, the function, what it was made knowing, and the instance it was made beside |
| an instance met again | its number |
| a fact learnt | the condition, and the side |
| a fact used | the fact, and what it decided |
| a field read | the field, and whether a fact answered |
| a function made that did not fit | the function, and the steps it was given |

Each is told only while an observer is set. With none, nothing is
built and nothing is counted, as today.

### 14.3 The form a person reads

One line for each thing told, indented by the depth of the calls
open, with the place in the program's text. A sketch for the
second turn of `count`, written by hand from what the lines of
§14.1 showed, and not the output of a tool:

    count  3:38  call of applied (open), 1 condition not decided
      arguments: count (known); [n - 1, acc + 1] (known in part: 2 entries, 0 known)
        entry 0: a call of instance 7. Nothing is known of what it gives.
        entry 1: a call of instance 11. Nothing is known of what it gives.
      facts that apply: none
      -> instance 4 (knows nothing), met again

The line "nothing is known of what it gives" is the finding of
§13.3, and here it is read off the trace.

A value is shown short: a number or a text as itself, a type by
its name, a function by its name where it has one, anything else
by its kind. The steps spent so far stand at the start of a line
where asked for.

### 14.4 A standard test of the specializer

A test says four things, in one form:

1. **The program**, as text.
2. **What is specialized, and what is known at its entry.**
3. **What is expected of the result**: that it answers as written
   on the arguments given; the steps a call; the steps to
   specialize, the instances and the parts.
4. **What is expected of the trace**, where the test is of a
   decision: a few lines that must be there, or must not. For the
   test of §13.4: "the call of `walk` is sent to an instance made
   knowing the type of entry 0".

The measured tests of `specialized.test.ts` and `entries.test.ts`
say 1 to 3 today, each in its own way. They would be said in this
one form, and a tool would print any of them with its whole trace
for review, as `next/ext/show-experiment.ts` prints an experiment
with what was made of it.

### 14.5 Asks

1. **Is the trace built this way**: more things told through
   `Kernel.observe`, and a tool that prints them?
2. **Is it built before the two things of §13.3**, so that those
   are designed and reviewed with it? Recommended.
3. **Are the present measured tests moved to the one form**, or
   only new ones written in it? Recommended: new ones first, and
   the present ones when each is next touched.

## 15. Ruled, 2026-12-09

The maintainer ruled the asks of §13.5 and §14.5.

| Ask | Ruling |
|---|---|
| §13.5, 1: the bound on the steps to specialize `counted` from its entry is 20,000 | Raised. See the remark below. |
| §13.5, 2: the rule that two values of one field are one waits for element facts | It waits, since no test case asks for it now. |
| §13.5, 3: what an instance gives back, and when a call is unfolded in place, come before lists | Yes. |
| §14.5, 1: the trace is more things told through `Kernel.observe`, and a tool that prints them | Yes. |
| §14.5, 2: the trace is built before the two things of §13.3 | Yes. |
| §14.5, 3: which tests are said in the one form | Open. The maintainer asked what the one form is; the answer is §14.4, and the ask is carried to the pull request that builds the trace. |

The maintainer's remark on the first: a bound on steps is a
protection against a specializing that runs away, and little more.
The review of the research found bounds of little use in
themselves, and better controls against running away than a bound
can be found. So the question is open whether a bound for each
program belongs among a test's conditions at all. Until it is
ruled, the bounds stand as they are and no new one is added for a
program of its own.

## 16. Built, 2026-12-09: the trace, and the one form of a test

Ruled in §15. The specializer tells a host what it does, a tool
prints it, and two tests are said in the one form of §14.4. One
ask of §14.5 was still open, and is ruled in §16.6.

### 16.1 What the kernel tells

`Kernel.observe` tells one more kind of thing, "specializing"
(`Specializing` in `next/kernel/interface.ts`). Each is told with
the part of the program it is about, the part's place, and the
steps the evaluation had spent.

| Told | Says |
|---|---|
| begun | a specialization began: the function, and the steps allowed |
| ended | it ended: made, at its limit, left as written, or refuted; the steps spent and the instances made |
| met | a call of a function being opened was met under conditions not decided: how many, and for each argument whether it is known, not known, or known in part, with the fields its unknowns carry |
| left | the call stays a call, and which of three reasons |
| sent | the call goes to an instance: its number, whether it was made for this call, made before, or is open, and the facts it was made knowing |
| instance | the body of a new instance is evaluated from here: its number, what it knows, and the instance it was made beside |
| done | that body is evaluated |
| learnt | a branch or a claim put facts in force: the condition, how it came out, how many facts |
| used | a fact in force answered what an expression would have left |
| field | a field of a value not known was read, and whether a fact answered |

Nothing is put together where no host listens. A test holds that
the program prints the same, in the same steps, with the same
counts, with a host listening and without.

The machine tells this kind. The reference kernel does not: it
specializes without the machine's instances, and a trace of it
would be another trace. The kernel's test says so where the two
differ.

Two things of the table in §14.2 are told otherwise than proposed.
"An instance met again" is the `sent` line, which says how the
instance was come by. "A function made that did not fit" is the
`ended` line with the outcome "as written".

### 16.2 The tool

    npx tsx next/ext/show-trace.ts --own '<the lines of a program; separated>'
    npx tsx next/ext/show-trace.ts --own --case counted

One line for each thing told, indented by the specializations and
instance bodies open, with the place as line and column. A part
written in a text is shown as written; a function by its name.
`--steps` begins each line with the steps spent. `--own` keeps the
lines about a part of the program's own text and leaves out the
modules'. `--only` keeps the kinds named. `--case` prints a test
of §16.4 with its trace, and says of each line it expects whether
it was found.

### 16.3 What the trace of `counted` shows

The whole trace of `counted` specialized from its entry is 9,018
lines, of which 6,733 say what a branch learnt. The lines about
the program's own text are 38. They begin:

    3:1  specializing entry, with 100000 steps
      2:1  specializing main, with 2000 steps
      2:1  ended, as written: 2000 steps, 26 instances
      1:1  specializing count, with 2000 steps
      1:1  ended, as written: 2000 steps, 26 instances
      1:63  call of applied met under 1 condition not decided; arguments 0: known; 1: known in part, 2 not known, carrying type
      1:63  instance 2 of applied, knowing nothing
      1:63  instance 2 done
      1:63  instance 7 of applied, knowing type of write(value, t) is {name: "Int", ...}, beside instance 2
      1:63  instance 7 done
      1:63  -> instance 7 (made for this call), knowing type of write(value, t) is {name: "Int", ...}
      ...
      1:57  call of applied met under 1 condition not decided; arguments 0: known; 1: not known
      1:57  instance 12 of applied, knowing nothing
      1:57  instance 12 done
      1:57  -> instance 12 (made for this call), knowing nothing

Three things are read off it.

- **The finding of §13.3 is two lines.** At column 63, `n - 1`
  hands over `n` carrying its type, and its instance is made
  knowing it. At column 57, the call of `count` hands over what
  two instances gave, and nothing is known of it.
- **4,000 of the 17,034 steps make nothing.** `main` and `count`
  are each specialized where they are made, with 2,000 steps, and
  each ends at that limit and stays as written. Each made 26
  instances that are dropped. This was not known before the trace.
- **Most of the work is in the modules.** 8,980 of the 9,018 lines
  are about a part of the standard language's own modules:
  conformance, members, types.

The trace of `walked` (§13.4) shows one thing more. At the call of
`walk` inside `walk`, the structure `s` is counted known, and the
call goes to one instance that knows nothing. No fact of a field
is used there. The gain measured in §13.2 for that program is at
`n - 1`, as in `counted`. The comment on the test of §13.4 said
the instance was made knowing the type of `s`; it is corrected.
Whether `s` should count as known there, holding a value that is
not, is to be looked at with what an instance gives back.

### 16.4 The one form of a test

`SpecializationCase` in
`next/ext/standard/specialization-case.ts`:

| Part | Field | Says |
|---|---|---|
| The program | `program` | the lines, in the standard language |
| What is specialized | `specialized`, `budget` | the name of a function of the program, and the steps given. Nothing is known at its entry but what the text says |
| What is expected of the result | `calls` | the arguments of each call. Each must print as the function as written prints |
| What is expected of the trace | `trace` | conditions, each a sentence and what must hold of the things told (§17) |

The cases are in `next/ext/standard/specialization-cases.ts`:
`counted` and `walked`. The form has no bound on steps yet, by
the remark of §15.

### 16.5 Tests

- `next/kernel/kernel.test.ts`: the host is told what the
  specializer did, in order, for a function of three lines; and
  nothing where none listens, in the same steps.
- `next/ext/standard/specialization-case.test.ts`: the two cases;
  a trace is whole (each thing begun is ended, the steps never go
  down, the steps said at the end are the steps counted);
  listening changes nothing.

One test was changed. The listener of the kernel's tests of
`observe` collected every kind told as a line, and a test of it
lists the lines exactly. It now keeps what the specializer did in
a list of its own. The lines that test expects are as they were.

### 16.6 Ruled while this was built, 2026-12-09

The maintainer confirmed both asks left open in §15, as
recommended.

- **New tests are written in the one form first.** A present
  measured test moves to it when it is next touched.
- **One loose bound serves every program, as a guard.** The
  measured figures are reported and no condition is set on them.
  So `next/ext/standard/entries.test.ts` no longer bounds the
  steps to specialize and the parts left for each program (15,000
  and 100; 20,000 and 8,000 for `counted`). One guard holds for
  all: 50,000 steps, half of what `spec` gives, and 20,000 parts.
  The share of the steps as written that a call may take stays a
  condition for each program: it says that specializing gained.

### 16.7 Asks

1. **Is the change to the kernel test's listener accepted?** It
   keeps the new kind apart; no line expected is changed.
2. **Is the specializing of a function where it is made, at 2,000
   steps and dropped, taken with the two held items?** It costs
   4,000 of 17,034 steps in `counted`. Recommended: yes, since
   when a function is opened in place decides it.

## 17. Ruled, 2026-12-09

The maintainer ruled the asks of §16.7 and of the pull request.

| Ask | Ruling |
|---|---|
| The change to the kernel test's listener | Accepted. |
| The specializing of a function where it is made, with the two held items | Yes: the three are dealt with at one time. |
| The trace is the machine's only | Yes. |

The maintainer's remark on the first: while the tool's output and
the specializer are still changed at every step, a test's
conditions on a trace stay loose and say what the program does,
so that they do not change at every step too. Done in the same
pull request:

- A condition on a trace is a sentence and a check of what was
  done, not a pattern over the words of a line.
  `SpecializationCase.trace` is a list of these. The cases say
  only the decision: for `counted`, that a call written in the
  program goes to an instance made knowing a field of what it
  hands over, that one goes to an instance that knows nothing,
  and that none stays a call.
- The kernel's test no longer lists every thing told in order. It
  holds that the specialization is told from its beginning to its
  end, with what the branch learnt, the call met, and that it was
  sent to an instance.

Next: the three things at one time. What an instance gives back;
when a call is unfolded where it is written; and whether a
function is specialized where it is made.

## 18. Built, 2026-12-10: a structure written out is known in part inside a call of the same function

Found while preparing step 3 of §8, lists. Built ahead of it, with
one ask.

### 18.1 What was seen

```
Sq = Type.define({side: Int})
Rect = Type.define({side: Int, other: Int})
either(n: Int, a: Int) => if n == 0 then Sq(a) else Rect(a, a)
picked(n, a) => either(value.typed(n, Int), value.typed(a, Int)).side + 1
```

Specializing `picked`, the read of `.side` asks the type of each
branch. For `Rect(a, a)` it was answered. For `Sq(a)` the trace
said "nothing says". No list is needed here: each branch makes a
value of one type, in view.

### 18.2 The cause

Every call of the standard language goes through one function,
`applied`, handed the function and the list of arguments written
out. So `Sq(a)` is met inside the call of `either`, and both are
calls of `applied`.

`docs/records/book-pass/one-evaluation-proposal.md` §21.1 holds a
limit: met inside a call of the same function, a structure is
known in part only if it has the entries it had in that call. It
is there for a structure that grows from call to call.

The list `[a]` has one entry and the list handed to `either` has
two. So `[a]` was known in no part, and the type written on `a`
did not reach the instance. `[a, a]` has two entries, as the list
around it does, and was known in part. A call kept its types only
where it was handed as many arguments as the call around it.

Seen directly, by a print in the kernel taken out again: at the
call for `Sq(a)` the list had one entry, not known, carrying one
field; a call of the same function was open; and the limit sent
it back as not known.

### 18.3 What is built

In `next/kernel/machine.ts`. A structure made by evaluating one
written out in a body is not held to the limit. Its keys are the
ones written, so it has as many shapes as the program has places
that write one. A structure a primitive made is held to the limit
as before: that is the one that grows.

Tried first and dropped: the limit taken out whole. Neither the
program above nor the parser engine ended, in 10 and 15 minutes.

### 18.4 Measured

Steps of one call, by the measure of
`next/ext/standard/specialized.test.ts` (a function called 100 and
200 times; the difference over 100).

| Program | As written | Made, before | Made, after |
|---|---|---|---|
| `either`, the `Sq` branch | 835 | 386 | 169 |
| `either`, the `Rect` branch | 955 | 213 | 213 |
| `summed` (`n + sum(n - 1)`, three turns) | 1,434 | 1,096 | 288 |
| `swapped` (three turns) | 181 | 32 | 32 |

Steps of `specialize`, and the instances made:

| Program | Before | After |
|---|---|---|
| `either` | 6,045 steps, 47 instances | 6,271 steps, 43 instances |
| `summed` | 5,430 steps, 44 instances | 10,910 steps, 78 instances |
| `swapped` | 6,340 steps, 49 instances | 7,191 steps, 60 instances |
| the arithmetic experiment | 52,119 steps | 50,081 steps |
| the parser engine | 176,649 steps | 174,699 steps |

The arithmetic experiment and the parser engine run in the steps
they did: 23,511, and 392,592 over the twelve texts, with the same
twelve trees. No other figure a test of `next/ext/` tells moved.

**The cost.** `summed` takes twice the steps to specialize, and
makes 78 instances for 44. Its run takes about a quarter of the
steps it took. `swapped` pays 851 steps more to specialize and
runs as before.

### 18.5 The test

A case in the one form, `either`, in
`next/ext/standard/specialization-cases.ts`. It holds that the
program answers as written, that each list of arguments written
in the program is known in part, and that no read of a field of
what the program makes goes unanswered. Both conditions on the
trace fail with the rule taken out.

No condition of a test before this one is changed.

### 18.6 Asks

1. **Is the rule accepted: a structure written out is known in
   part whatever call it is met in?** Recommended: yes. It
   narrows a limit that was built with no ask, to the case the
   limit was written for. The cost is in §18.4.

**Ruled, 2026-12-10.** The maintainer: "Confirmed". The rule
stands as built.

### 18.7 Terms introduced

No terms introduced.

### 18.8 What this means for lists

The program of §18.1 was to be the one that shows the need for a
list. It does not need one: each branch is read apart. A list is
needed where a choice of two types leaves the place it was made:
as the answer of an instance, or handed on to one. The proposal
for step 3 starts from such a program.

## 19. Proposed, 2026-12-10: lists, in two parts

Step 3 of §8. A proposal: nothing here is built. Four asks.

### 19.1 The program

```
Sq = Type.define({side: Int})
Rect = Type.define({side: Int, other: Int})
pick(n: Int, a: Int) => if n == 0 then Sq(a) else if n == 1 then Rect(a, a) else pick(n - 2, a)
shown(n, a) => pick(value.typed(n, Int), value.typed(a, Int)).side + 1
```

`pick` calls itself, so its call goes to an instance. What the
instance gives back is a `Sq` on one path and a `Rect` on another.

Seen in the trace, 2026-12-10, after §18: the read of the type at
`Sq(a)` and at `Rect(a, a)` is answered. The read of the type of
what `pick(n - 2, a)` gives is not: "nothing says". So `.side` on
the answer of `pick` is searched for at each run.

### 19.2 Why nothing says

What two branches give is joined (`joined`,
`next/kernel/machine.ts`): the fields both give, with the same
value. Here both give the field `type`, with two values. The join
keeps nothing. The same holds for the fact a parameter has from
its argument: it is one value or none.

### 19.3 Part one: the list is carried

Where the specializer keeps one value of a field, it keeps a
short list.

- **The join of two branches** is the two lists as one, each value
  once. Today's rule is the case where both lists are the same
  list of one.
- **What an instance gives back** is a list for each field.
- **What a parameter has from its argument** is the list the
  argument had.
- **Over the bound** the field is not known, as today. The bound
  starts at 4 (§5, ruled).
- **A read of the field** is answered only by a list of one, as
  today. A list of two or more answers nothing yet.
- **The trace tells the list.** A fact told holds its values. A
  read that meets a list of two or more says so, with its length.

Part one changes no function made. It is built so that part two
can be measured before it is designed: the trace then says how
many reads meet a list, and of what length, in the programs there
are and in the parser engine.

**Two values of a field are one** where they are the same
information, as today. §3 says the registration of a field is to
say this, and for `type` by the name. That is not built (§13.1): a
type made anew makes no fact yet, so no case needs it. Part one
keeps to this.

### 19.4 Part two: the split

Where a read meets a list of two or more, the specializer writes
a choice the source did not: a test of the field against each
value but the last, and what follows specialized once for each
(§3.2, ruled).

How far "what follows" reaches is not settled here. §3.2 says the
rest of the function's body. The specializer evaluates a body
part by part and has no hold on the rest of one from the middle.
Two courses are in view:

- the choice is written around the smallest part that holds the
  read, and the parts after it meet the list again;
- the choice is written where the value with the list is bound,
  around everything that reads it.

Part one's counts say which is worth building. Part two is then
proposed on its own, with what was measured.

**The test's two sides** need nothing of their own once the split
is there: inside a case the list is of one, and a test of the
type is decided while specializing. They are built only for a
list over the bound, and only if part one finds such lists.

### 19.5 What to measure in part one

For each of the cases in the one form, the experiments, and the
parser engine:

- the reads of a field that meet a list of two or more, by length;
- the reads that meet a list over the bound;
- the steps of `specialize` and the instances made, before and
  after. A list makes an instance's knowledge finer, so more
  instances may be made.

### 19.6 Asks

1. **Is step 3 built in the two parts of §19.3 and §19.4?**
   Recommended: yes.
2. **Does a fact told to an observer hold a list of values in
   place of one?** `FactTold.value` becomes `values`, in
   `next/kernel/interface.ts`. It is an interface file, so the
   merge is the maintainer's, and the tool stream reads it.
   Recommended: yes, with the interface's version kept at 3 as
   for the last additions. The other course keeps `value` for a
   list of one and adds `values` beside it.
3. **Is part two proposed on its own once part one has
   measured?** Recommended: yes.
4. **Does a list make instances apart?** Two calls of one
   function, one knowing the type is `Sq` and one knowing it is
   `Sq` or `Rect`, go to two instances. Recommended: yes, as two
   single values do today; part one measures what it costs.

### 19.7 Terms introduced

No terms introduced. "Field fact" and "case split" are of §10.

### 19.8 Ruled, 2026-12-10

The maintainer ruled the four asks, in conversation.

| Ask | Ruling |
|---|---|
| 1. Two parts | Yes: "let's return the 'list', in this case a union of types, and then step two implement the split." |
| 2. A fact told holds its values | Yes, as recommended. |
| 3. Part two proposed on its own | Yes, as recommended. |
| 4. A list makes instances apart | Yes, as recommended. |

The maintainer's remarks:

- **The word.** What §19 calls a list the maintainer calls a set,
  an unordered collection, or a union, a thing defined as A or B.
  It is no list of the language. From here the records say **set**
  for the values a field may hold; the build's pull request asks
  for the term.
- **The field.** The field of §19 is `type`, which a value carries
  beside what it holds. It is not `side`. The program reads `side`
  from what `pick` gives, and that read asks the type first.
- **The read after it.** "The `side` field is keyed by different
  symbols in the two types, so we need the set of results to be
  transformed across multiple operations." A set of types gives,
  at the search for a member, a set of members; at the read, a
  set of what is read. Part one carries a set of a field's values
  and no more; this is what part two has to settle.
- **Where the split is not needed.** Were `Sq` and `Rect` of one
  base type `Poly` with a field `side`, one search would serve
  both, and a split would be right and not needed. This is the
  record of overrides of §4. "At this point the split is the best
  path forward."
- **Code grown twice.** "If we find redundant code growth a
  problem, we'll introduce common subexpression elimination."
- **Terms.** "We likely need a set of terminology for describing
  PE results with unions and other logical operations on metadata
  fields." Not drafted here.
- **The plan behind it.** The maintainer's first plan was to give
  an expression's result a value "unknown", and to keep all that
  is known of it beside it as logical expressions; evaluation
  would then work on unknown values and make new ones, known or
  not, with new knowledge from the old. "We should try this when
  we've built a formal logic engine."

## 20. Built, 2026-12-10: the set of a field's values, in a join and in what an instance gives back

Part one of §19, in part. Ruled in §19.8. Three asks, ruled in
§20.7.

### 20.1 What is built

In `next/kernel/machine.ts`.

- **A set.** Where the specializer kept one value of a field in
  what an answer carries, it keeps a set of at most 4 (`SET_BOUND`).
  Two values are one where they are the same information.
- **The join of two branches** keeps each field both give, with
  the values either gives. A field one branch does not give is
  not known. Over the bound it is not known.
- **What an instance gives back** is a set for each field.
- **A read** is answered only by a set of one. A read that meets a
  set of two or more is told so, with how many (`among`).

In `next/kernel/interface.ts`, as ruled 2026-12-10 ("I agree with
the transition phase, both `value` and `values` fields, with
`value` always containing one of the items in `values`"):

- `FactTold` gains `values`. `value` stays and is one of them.
- The thing told of a read, `"field"`, gains `among`, where the
  field is one of two or more values.
- The interface's version stays 3.

`next/ext/trace.ts` prints a set as "one of a, b", and a read that
meets one as "it is one of 2 values, and which is not known".

### 20.2 Not built

**What a parameter has from its argument is still one value or
none.** A fact in force is one value under one key, and that is
read in many places. No program there is hands a value with a set
on to an instance and reads it there. It is asked below.

### 20.3 The program that shows a set

```
grow(n: Int, a: Int) => if n == 0 then Sq(a + 0) else if n == 1 then Rect(a + 0, a + 1) else grow(n - 2, a + 1)
shown(n, a) => grow(value.typed(n, Int), value.typed(a, Int)).side + 1
```

The trace: the instance's answer "carries type one of" the two
types, and the read of the type of what `grow` gives "is one of 2
values, and which is not known".

### 20.4 The program of §19.1 shows none

`pick` of §19.1 hands `a` on as it was handed it. Seen by prints
in the kernel, taken out again:

- At the first call, what is known of `a` is said of "the value a
  type was written on". At the call inside, `a` is the instance's
  own parameter. The two are said differently, so the call inside
  does not meet the instance whose body is open. It goes to
  another, whose body is a plain call of `pick`. Nothing is known
  of what that gives.
- Inside an instance, a call that is handed the instance's own
  parameter does not carry the field fact the instance has of it.
  So `Sq(a)` there gives nothing known.

**Tried and taken out:** a rule that hands such a field fact on
with the parameter. `pick` then came nearer, and `counted` took
199 steps a call for 31, with its case failing: its call of
itself no longer met the open instance. `walked` took 208 for 57.

So the two things are one question: how what is known of a value
is said, so that a parameter handed on unchanged is the same
knowledge at the next call. It is asked below.

**Corrected, §21.1:** the first point above is wrong. The call
inside does meet the open instance; the second point is the
whole cause.

### 20.5 Measured

No figure a test of `next/ext/` tells moved. The case added,
`grown`: 23,009 steps of `specialize`, 227 instances.

Reads that meet a set, counted in the trace of each case in the
one form: `counted`, `walked`, `summed` and `swapped`, none;
`either`, three; `grown`, six. In `either` the three are reads of
the type of the conditional itself, which is one of two; each is
then answered branch by branch, as §18 says. Only in `grown` does
a set come from what an instance gives back. The parser engine
registers no field, so it has no such read.

So the split of part two has one program to be measured on, and
§20.4 is what stands before more.

### 20.6 Tests

`next/ext/standard/specialization-cases.ts`, the case `grown`: the
program answers as written at three calls; an instance's answer
carries a field with a set of two values; a read written in the
program is told the field is one of two; each fact told holds its
`value` among its `values`. It fails with the bound set to 1.

Whole suite: 1,213 pass and 1 to-do; 425 pass and 8 to-dos; 36
pass. No condition of a test before this one is changed.

### 20.7 Asks

1. **Is the term "set" ratified** for the values a field of a
   value not known may hold, with "union of types" where the
   field is `type`? §19.8 records the maintainer's words.
2. **What is next: the question of §20.4, before the split?**
   Recommended: yes. Without it a function that hands a value on
   unchanged shows no set, and that is the common shape. It would
   be looked into and proposed on its own.
3. **Is a parameter's set from its argument (§20.2) left until a
   program needs it?** Recommended: yes.

**Ruled, 2026-12-10.** The maintainer: "1. Terms ratified 2. Yes
before split 3. Yes until needed". So "set" and "union of types"
are ratified; the question of §20.4 is next, before the split; a
parameter's set from its argument waits for a program that needs
it.

### 20.8 Terms introduced

- **Set** — the values a field of a value not known may hold: it
  holds one of them, and which is not known where there are two
  or more. Ratified 2026-12-10.

## 21. Built, 2026-12-10: a fact about an entry makes a structure known in part

The question of §20.4, looked into as ruled in §20.7. One cause
was found, and one narrow change answers it. It is built and
measured; the ask is whether it stands.

### 21.1 What was found

§20.4 gave two points. Seen again in the trace of `pick` of
§19.1, on the tree of §20:

- **The first point was wrong.** The call inside does meet the
  instance whose body is open: instance 64 is made for the first
  call of `pick`, and the call at `pick(n - 2, a)` inside it goes
  to instance 64, "made before". What is known of `a` is said the
  same at both calls.
- **The second point is the whole cause.** Inside the instance,
  `Sq(a)` hands over the list of its arguments, with `a` its one
  entry. A structure is known in part where an entry of it is
  known, or where a rule lists a field of an entry. `a` is the
  instance's own parameter: it is not known, and no rule lists
  its fields. So the list counted as not known at all, the call
  went to an instance knowing nothing, and nothing was found of
  what `Sq(a)` gives. The join of the two branches then held
  nothing.

The fact the instance has of `a` was in force the whole time. A
call already reads the facts in force for what applies to it
(`knowing`), once the structure is known in part: `n == 1` inside
the same instance was made knowing the type of `n` that way,
because its list has a known entry beside `n`.

### 21.2 What is built

In `inPart` (`next/kernel/machine.ts`): an entry that a field
fact in force is about counts as an entry something is known of,
as an entry does that a rule lists a field of. Nothing else
changes. The fact is not carried a second time: the call reads
it of the facts in force, as before.

This is narrower than the rule tried in §20.4. That rule listed
the fact's field for every use, so it also changed what a call
carries, and `counted` lost its meeting of the open instance.

### 21.3 Measured

- `pick`: instance 64 is found to give "type one of" `Sq`,
  `Rect`. The reads at `pick(n - 2, a)` and at `.side` are told
  "it is one of 2 values, and which is not known". Steps of the
  specialization: 14,949 before and after. Instances: 111 before
  and after. Parts written: 3,254 before, 2,981 after.
- Every step figure the suite prints is as it was. One written
  figure moves: `summed` writes 3,968 parts for 4,216.
- No function made answers a read it did not answer before: a
  set of two answers nothing (§20.1).

### 21.4 Tests

Case `picked` in `next/ext/standard/specialization-cases.ts`:
the program of §19.1, three calls, two conditions on the trace
(an instance's answer carries a field with a set of two values;
a read written in the program is told the field is one of two).
Both fail with the change off.

### 21.5 Not built

- A parameter handed over bare, outside a structure, with a fact
  about it: the standard language hands every argument in a
  list, so no program of it meets this.
- Part two, the split (§19): proposed next, on its own.

### 21.6 Asks

1. **Does the change stand?** An entry a field fact in force is
   about makes its structure known in part. Recommended: yes.
2. **Is part two, the split, next?** Recommended: yes, proposed
   on its own.

**Ruled, 2026-12-11.** The maintainer: "All asks confirmed as
recommended - including tackling the split next." So the change
stands, and part two, the split, is next, proposed on its own.

### 21.7 Terms introduced

No terms introduced.

## 22. Proposed, 2026-12-11: part two, the split

Part two of §19, ruled next in §21.6. Nothing is built. This
section says what was measured, what the kernel has already, and
the split proposed in two steps.

### 22.1 Measured

Counted from the trace, on the tree of §21.

| Program | Reads of a field | Not answered | Meeting a set |
|---|---|---|---|
| `counted` | 177 | 113 | 0 |
| `walked` | 117 | 106 | 0 |
| `summed` | 110 | 89 | 0 |
| `swapped` | 58 | 51 | 0 |
| `either` | 47 | 38 | 3 |
| `grown` | 366 | 289 | 18 |
| `picked` | 210 | 169 | 18 |
| the parser engine | 0 | 0 | 0 |

- Every set met holds two values. None is over the bound.
- The parser engine reads no field: it is written in Allegretto,
  which has no `type`. Of its 879 instances none gives a set. The
  split touches programs of the standard language only.
- In each of the three cases the reads come of one place in the
  program: the read of `.side` from what the function gives. In
  `grown` and `picked` one such read is told as three lines, the
  third branch, the inner conditional and the whole.

### 22.2 Where the set is read

`x.side` is `member(x, name)` of
`next/ext/standard/lib/standard.alg`. `member` reads the type of
`x` in three of its parts: `is_plain`, `has_type` and `type_of`.
Each read is the kernel's `carried(value, name, otherwise)`. The
search that costs follows them: `member_of`, then the members of
the type by name.

So the first course of §19.4, a choice around the smallest part
that holds the read, would write three choices in `member`, each
around a read that costs little, and the search after them would
still not know the type. The second course is the one that pays:
the choice is written where the value is handed to what reads it.

### 22.3 What the kernel has already

- **A call goes to an instance made for what is known of what it
  is handed**, a field of an argument with the rest. An instance
  of `member` that knows the type of `p` decides all three reads
  and runs the search while specializing.
- **What a function reads is noted** (`asks`): the kernel knows
  that `member` asks the type of its first argument.
- **A use of a choice is carried into its branches**
  (`carriedIn`): a primitive handed a conditional not decided is
  worked out for each branch, and what is left is the choice
  between the two answers on the one condition, evaluated once.
  Today this is for a primitive whose branches are known values.

### 22.4 Step one: a call is carried into the branches of what it is handed

Where a call hands over a conditional not decided, and

- the function called asks a field of that argument,
- the set of the field over the branches holds two values or
  more, and no more than the bound,

the call is written once for each branch, under the conditional's
own condition:

```
member(if c then A else B, name)
    is left as
if c then member(A, name) else member(B, name)
```

Each call then goes to an instance as any call does, knowing what
its branch carries. A branch that is itself such a conditional is
carried into in turn. A branch whose own set holds two values or
more, which no condition of the program tells apart, stays a call
of the instance that knows nothing: step two is for that.

- **No test is written that the program did not write.** The
  condition is the program's, and it is evaluated once.
- **Nothing is split that does not gain.** A function that does
  not ask the field is called as before. So is one handed a
  conditional whose branches carry the field alike.
- **The code is written twice.** Ruled in §19.8: common
  subexpression elimination comes if the growth is a problem.
- **This is the maintainer's remark of §19.8 as built:** the set
  of types is not turned into a set of members and then a set of
  what is read. Each operation is done once for each case, inside
  the case.

Expected, to be measured: `either` reads `.side` with no search
at run time on either branch. `grown` and `picked` do on two
branches of three; the third is the call of the function itself.

### 22.5 Step two: the test of a field

The third branch of `picked` is what an instance gives back, with
a set of two types. No condition of the program tells them apart
there, so a test has to be written: the field read at run time,
compared with each value but the last (§3.2).

That needs one thing not yet built: how two values of a field
are found to be one at run time. §3 leaves it to the registration
of the field, and for `type` says the name (§13.1). A type is a
structure with its members, so comparing the whole is not the
kernel's `same`.

Step two is proposed on its own, after step one is measured. The
measure then says how many reads are left for it.

### 22.6 What stays as it is

- A read is answered only by a set of one (§20.1).
- The bound on a set is 4 (§5).
- Over the bound nothing is split and the search stays (§3.2).

### 22.7 Asks

1. **Is the split written where the value is handed over, not at
   each read?** §22.2. Recommended: yes.
2. **Is step one built: a call carried into the branches of a
   conditional it is handed, on the conditional's own condition?**
   §22.4. Recommended: yes.
3. **Is step two, the test of a field at run time, proposed on
   its own after step one is measured?** §22.5. Recommended: yes.
4. **Does this change §3.2?** §3.2 says the split is made where
   the field is first read and covers the rest of that function's
   body. Step one makes it one call earlier and covers the whole
   of the function called. Recommended: §3.2 is kept as ruled and
   §22 recorded as what replaces that point.

### 22.8 Terms introduced

No terms introduced. "Carried into the branches" is the kernel's
own wording for `carriedIn`; "case split" is of §10.

### 22.9 Ruled in conversation, 2026-12-11: the loop is split from the paths that end it

The maintainer reviewed the cases before answering §22.7, and the
proposal changed. This subsection records what was counted, what
was ruled, and what of §22.4 to §22.7 stands.

**Counted.** Of the instances made in the seven cases and the
parser engine, two give a set: `grow` in `grown` and `pick` in
`picked`, each the field `type` with two values. They are one
case: a function that calls itself as the last thing it does,
whose paths that do not call it give different types. Both
programs were written to show a set. No other field than `type`
exists, so no other set of facts has been met.

**The maintainer's view.** "There will not be a simple general
rule determining where to put the split - it's an optimization
question." A function that does not call itself is unfolded in
place, so the split is there in its unfolded body. A function
that calls itself is unfolded one level already, and that leaves
the union on the call inside. Two transformations were weighed,
"semantically the same":

1. The function takes a function as one more argument and applies
   it to what each path that does not call it gives. The rest of
   the caller is passed as that function.
2. The function is split in two. The first keeps the calls of
   itself, and where a path does not call it, gives back the
   function's arguments. The second calls the first and applies
   what it gives to the expressions of those paths. The second
   replaces the function; it does not call itself, so it is
   unfolded in place.

**Ruled:**

- "Let's go with option 2, and apply the transformation to every
  tail recursive function."
- The first function gives back a tag with the arguments, which
  says which path ended it: "returning a tag is the right
  solution." The second function reads the tag. No condition of
  the program is evaluated twice.
- "The recursion handling solution should check for tail
  recursion - if the function is not tail recursive then it
  should log the function and fail, so we can address the new
  case then."
- No new cases are written until one arises.

**Written out for `pick`:**

```
pick(n, a) => if n == 0 then Sq(a) else if n == 1 then Rect(a, a) else pick(n - 2, a)

    is made into

pick_loop(n, a) => if n == 0 then [0, n, a] else if n == 1 then [1, n, a] else pick_loop(n - 2, a)
pick(n, a) => (r => if r.0 == 0 then Sq(r.2) else Rect(r.2, r.2))(pick_loop(n, a))
```

`grow` is the same with `a + 1` handed on. The loop gives one
shape whatever path ends it, so nothing it gives is a set.

**What of §22.4 to §22.7 stands:**

- §22.4, a call carried into the branches of a conditional it is
  handed, is still needed: it is what reads `.side` in each branch
  of the second function, and in `either` today. The maintainer's
  words for it: "Specialization would then pull the calling
  expression into the branches of the non-recursive paths and the
  split resolved."
- §22.5, the test of a field at run time, is not needed for the
  one case met. It is not proposed.
- Asks 1 to 3 of §22.7 are answered by the above. Ask 4: §3.2's
  point on where the split is made is replaced by this
  subsection.

**What "fail" covers, ruled the same day.** The review session
asked whether a function that calls itself other than last is
left as it is today, and fails only where its instance gives a
set. The maintainer: "No - I mean throw an exception so we
immediately investigate the case. It's important we handle every
recursive form necessary, but no unnecessary ones." So a function
that calls itself other than last, met while specializing, throws.
`sum` of case `summed` is such a function (`n + sum(n - 1)`), and
others are expected in the standard library and the parser
engine. Each is a case to look into as it is met. They are
counted first, before the build, so the forms there are can be
seen together.

**For the build, not settled here:** what the first function
gives back beside the tag is what the ending paths read, which is
the arguments in the two cases and may be more in another; and
every call of the standard language goes through `applied`, so
"calls itself last" is read off the body an instance left.

## 23. Ruled, 2026-12-11: the forms of recursion there are

Before the build of §22.9, the functions that call themselves and
are specialized today were counted, so that the exception ruled
there fires only on a form not yet seen. Nothing is built in this
section.

### 23.1 Counted

Counted by a probe in a copy of the kernel, taken out again. A
call counts as last where it is the whole of a branch of the
conditionals the body left is made of.

| Where | Functions | Calling themselves last only | With a call not last |
|---|---|---|---|
| The seven cases, the programs' own | 6 | 4 | 2 |
| The standard library, in those cases | 14 | 12 | 2 |
| The parser engine and Allegretto's grammar | 40 | 38 | 2 |
| All | 60 | 54 | 6 |

Not counted: the small programs of
`next/ext/standard/specialized.test.ts` and
`next/ext/standard/entries.test.ts`.

### 23.2 The six, as three forms

**Form A: the answer is built from the answer of the call.**
`sum` of case `summed` (`n + sum(n - 1)`), and `outline_from` of
`next/ext/lib/engine.alg`, which joins a text to what its call
gives. Work is left after the call, so no loop can be split off
as §22.9 has it. Neither gives a set.

**Form B: a declared answer type leaves a check around the
call.** (Where the check stands is put right in §24.1.) `walk` of case `walked` is written with the call last and
with `: Int`. As left, its body is a claim that the answer's type
is `Int`, then the answer, and the claim reads the type of what
the call gives. `count` of case `counted` has the same `: Int`
and shows the call last: the type of its own answer was found, so
the check was decided while specializing. `sum` has this form
too, beside form A.

**Form C: the function reaches itself through others, down a
nested structure.** `has_each` and `holds_each` of
`next/ext/standard/lib/conformance.alg`: the call written last is
last, and a second call comes of `has_one` and `holds_all`, which
are unfolded in place and lead back through `agreeing` to the
same function for a member's own type. `body_of` of `engine.alg`
reaches itself through `read`, down the rules. There is no one
loop to split. None gives a set.

The ways down to the calls not last were printed for `counted`,
`walked` and `summed`. `outline_from` and `body_of` are placed by
their text and the count.

### 23.3 Ruled

The maintainer, on being asked whether to look at the forms
before the exception is built: "let's look at them first". Then,
on the two asks: "Both asks confirmed as recommended."

1. **Form B is moved out of the loop.** The loop gives back its
   tag and arguments unchecked, and the function that replaces
   the original checks the answer once. Every level checked the
   same value against the same type, so one check says the same.
   The function then calls itself last and is split as §22.9 has
   it.
2. **Forms A and C are named as known forms and left as they are
   today.** The exception of §22.9 is kept for a form not named
   here.

### 23.4 Terms introduced

No terms introduced.

## 24. Built, 2026-12-11: a loop is split from the paths that end it

The split of §22.9 and §23.3 is built, in two parts. One ask is
open (§24.7): the split is applied to fewer loops than was ruled,
because applied to every loop it cost steps.

### 24.1 The shapes, as the instances show them

Each instance's body was printed as it was left. Three things
were found that §22 and §23 did not say.

- **The loop is an instance of the one function every call goes
  through.** For `pick` of case `picked` it is that function made
  for `pick`, knowing that both arguments are `Int`. Its body is
  the two conditionals, and each path is one call: of the instance
  that makes a `Sq`, of the one that makes a `Rect`, or of itself.
- **A declared type of the answer leaves its claim on each path,
  and not around the whole.** §23.2 said of form B that the body
  is "a claim that the answer's type is `Int`, then the answer".
  It is not. The claim was carried into the paths. A path that
  ends the loop holds the claim of what it gives. The path that
  goes round holds the claim around the call of the instance
  itself, and that claim reads what the call gives and nothing
  else.
- **Where the type of the answer is found, no claim is left.**
  `walk` of case `walked` with `: Int` shows the call last.

### 24.2 What is built

**A call is carried into the branches of a conditional it was
handed** (§22.4). A function that does not call itself is unfolded
in place. Where a read of a field in its body met a set of values,
and the argument read is a conditional not decided, the call is
evaluated again for each branch, and what is left is the
conditional of the two. Only the call that put the argument off is
carried, so one use is carried once.

**A loop is split from the paths that end it** (§22.9). Where an
instance's body calls the instance only as the last thing a path
does, and what the body gives carries a set of values in some
field:

- The body is made the loop. Each path that ends it gives a
  structure: the number of the path, then the unknowns of the
  instance that the ending paths read.
- A call of the instance from outside its body is the choice
  between the ending paths, by the number. Each path is written
  there as the body left it, with each unknown read from the
  structure. The loop is called once and its structure held.
- The first part then carries a use of that choice into each
  path.

For `pick` the loop gives `[0, a]` or `[1, a]`, and
`pick(n, a).side` is left as the choice, on the number, between
the `side` of a `Sq` and the `side` of a `Rect`, each read with
the type known.

**The claim around the call is left out of the loop** (§23.3,
form B). It reads what the call gives and none of the instance's
unknowns, so every turn would make it of the one answer; and the
path that ends the loop makes the same claim of what it gives.

**Forms left as they are** (§23.3, forms A and C). A call of the
instance that is an argument, an entry, or part of a condition
leaves the body as it was. So does an instance that another body
called while its own was open: it reaches itself through others.

**Faults, said at once.** Two forms not met throw: a call of the
instance from inside a function written in its body, and a claim
around the call that reads an unknown of the instance. A third
fault guards the build: a loop that was split is called only by
its own turns and by the reading of a call from outside, and any
other call of it, found when the parts left are counted, throws.

### 24.3 Measured

Steps a call, by the harness of
`next/ext/standard/entries.test.ts` (the call made 100 and 200
times, the difference taken). "Written" is the program as
written.

| Call | Written | Before | Carried only | With the split |
|---|---|---|---|---|
| `either(1, 5)` | 972 | 282 | 247 | 247 |
| `picked(4, 5)` | 1,780 | 317 | 317 | 287 |
| `picked(3, 5)` | 1,550 | 306 | 306 | 276 |
| `picked(0, 5)` | 916 | 283 | 248 | 248 |
| `grown(4, 5)` | 1,972 | 329 | 329 | 299 |
| `grown(3, 5)` | 1,678 | 314 | 314 | 284 |
| `grown(0, 5)` | 980 | 287 | 252 | 252 |

**Applied to every loop, the split cost steps.** It was built
first as ruled, for every function that calls itself last. Case
`picked` then split 54 of its 111 instances, most of them loops of
the standard library whose answer is one thing. Each call of such
a loop from outside builds a structure and reads it back, for
nothing:

| Call | Before | Every loop split | Only loops that give a set |
|---|---|---|---|
| `counted(1, 3)` | 226 | 247 | 226 |
| `counted(5, 0)` | 181 | 201 | 181 |
| `walked(7, 2)` | 244 | 244 | 244 |
| `summed(4)` | 324 | 324 | 324 |

So the split is applied only where the ending paths give a set.
In `picked` that is one instance of the 111.

`specialize` takes more steps where a use is carried, since the
function's body is evaluated once more for each branch: `either`
6,271 to 6,555, `picked` 14,825 to 16,867, `grown` 23,009 to
25,051. Case `checked` takes 21,842 with the split and 24,102
without, and 363 steps a call of `checked(4, 5)`, of 1,978 as
written. No other step figure of the suite moved.

### 24.4 Where this departs from what was ruled

1. **Not every tail-recursive function is split.** Ruled: "apply
   the transformation to every tail recursive function." Built:
   only where the ending paths give a set, for the cost measured
   in §24.3. Every body that calls its own instance is still read
   for its form, so the two faults fire for any of them. This is
   ask 1.
2. **The second function is not a function.** Ruled: the second
   function "replaces the original function, but is itself
   non-recursive, so is unfolded in place". Built: at each call
   from outside, the ending paths are written in as the body left
   them, with the unknowns replaced. Nothing is evaluated again
   there. The effect is the same: the call is a choice between
   the paths, in the caller's body.
3. **A path that cannot be written in another body leaves the
   loop unsplit.** (Changed by the ruling of §24.9: it is now a
   fault.) That is a path holding a value not yet
   evaluated that was made in the body, a decision with what it
   rests on, a name of a block of the body, a refutation the body
   came to, a function written in the body, or more than 150
   levels. No case has such a path. It is not a fault: the loop
   is then as it was before.

### 24.5 Not built

- A loop called with arguments whose type is not known where
  they are handed over. Tried: `picked` with
  `shown(n, a) => pick(n, a).side + 1`. The read of the type is
  told nothing there, as it was before: the call goes to the
  instance that knows nothing of its arguments, and that one does
  not call itself. The cases hand their arguments over typed.
- §22.5, the test of a field at run time: dropped by §22.9.
- Transforms for forms A and C: ruled out on 2026-12-11, "these
  are very unlikely to benefit us".

### 24.6 Tests

- One condition added to the cases `either`, `grown` and `picked`
  of `next/ext/standard/specialization-cases.ts`: after the last
  read told that a field is one of two values, the next read is
  answered. With the first part off, all three fail. With the
  split off, `grown` and `picked` fail.
- A case added, `checked`: `picked` with `: Any` declared for the
  answer, so that the claim around the call is there to be left
  out. With the split off it fails. It is the test of form B, and
  no new form of recursion.
- No condition of a test was changed or taken out.

Whole suite: 1,213 pass and one to-do; 431 pass and eight to-dos;
36 pass. The to-dos are those there were.

### 24.7 Asks

1. **Is the split to stay with loops whose ending paths give a
   set?** Recommended: yes. Applied to every loop it adds 20
   steps to a call of `counted` and helps no call measured.
2. **Is case `checked` taken as a test of what was built, and not
   as a new case?** Recommended: yes. On 2026-12-11 it was ruled
   that no new cases are written until one arises. Without it the
   handling of form B has no test.

### 24.8 Terms introduced

No terms introduced.

### 24.9 Ruled, 2026-12-11

The maintainer: "Both asks confirmed as recommended." So the
split stays with loops whose ending paths give a set, and case
`checked` stands.

And on cases, tests and exceptions: "we need to be strict about
what forms are handled and throw exceptions for any cases that
don't match. We do need test cases to match each handled case."

**Changed for it.** Point 3 of §24.4 left a loop unsplit, without
a word, where a path could not be written in another body. That
is a case that does not match. Where such a loop gives a set, it
now throws. A loop that gives no set is not split whatever its
paths hold, so it does not throw.

**Each handled form and its case:**

| Form | Handled how | Case |
|---|---|---|
| Calls itself last, paths give a set | split | `picked`, `grown` |
| The same, with a claim around the call (form B) | claim left out, split | `checked` |
| Calls itself last, answer is one thing | left as it is | `counted`, `walked` |
| Answer built from the call's (form A) | left as it is | `summed` |
| Reached through others (form C) | left as it is | every case, in the standard library |
| A conditional handed to a function that is opened | call carried into the branches | `either` |

**The three faults have no test.** No program was found that
reaches one: a call of itself inside a function written in the
body, a claim around the call that reads an unknown, a path that
cannot be written in another body. Each is a case to add when a
program first throws it.

## 25. Mended, 2026-12-11: a field a value carries is written out where it holds an unknown

Found while measuring arrays for element facts (step 4 of §8).

### 25.1 The fault

`f(n) => [n]`, specialized, gave a function whose answer was
never known. `print(g(1).length)` printed nothing, and nothing
was reported. The program as written prints 1.

- An array written out is typed by its items. With the item not
  known, the type is not known: it is an expression that holds
  the unknown.
- The specializer wrote the type on the structure as a field,
  left as it was.
- A body is written out part by part. What a value carries was
  not written: the function made carried the field as the
  specialization left it, with the unknown of the specialization
  in it.
- A call puts its arguments into what a body writes, and not
  into what a value carries. So the type stayed unknown at every
  call.

It is on every tree looked at, back to 2026-12-09. No test
specialized a function whose answer carries a field worked out
from an argument.

### 25.2 The mend

Where a body is written out (`asBody` of `next/kernel/core.ts`),
a value that carries a field whose value holds an unknown is
written as the field's writer applied: the value without that
field, and the field's value as it is left. A run writes the
field then. A field with no unknown in it stays carried, as
before: the type of `Sq(a)` is such a one.

- The value is bits, a structure or a function.
- **An unknown** is a parameter that is not of a function inside
  the field's value. A parameter that a value put off in a run
  reads in its own scope is none: it is what the call was given.
- Nothing else of a field is asked or walked.

**Two forms were tried first and dropped.** Writing every field
that "holds something to write" walked the names inside types,
and one program (`counted`, specialized early and then from its
entry) came to a kernel fault. Counting a put-off value's own
parameter as an unknown wrote fields that were sound, and cost 1
to 4 steps a call in three programs. With the form above no
figure of steps a call moved. One program's specialization takes
one step more (`arrays`, specialized early: 24,965 to 24,966).

### 25.3 Tests

- `next/kernel/fields.test.ts`, one test: a function whose
  answer carries a field worked out from its argument, for a
  structure, bits and a function. Specialized, it answers as
  written. With the mend off it fails on the machine. It
  passes on the reference kernel.
- A case, `built`, in
  `next/ext/standard/specialization-cases.ts`: an array built in
  a loop of as many turns as the call says, then read by place.
  It prints 10, 20 and 0, written and specialized. Before the
  mend the function made printed nothing. On 2026-12-11 it was
  ruled that no new case is written until one arises; this one
  arose.

### 25.4 Measured, for element facts

Steps a call, by the harness of §24.3.

| Program | Written | Specialized |
|---|---|---|
| a loop over `[Sq(a), Sq(a + 1)]` reading `.side` | 2,687 | 251 |
| the same over `[Sq(a), Rect(a, a + 1)]` | 2,323 | 207 |
| `[Sq(a), Sq(a + 1)].reduce(...)` | 1,700 | 251 |
| `[Sq(a), Sq(a + 1)][b].side`, `b` not known | 1,145 | 320 |
| `[Sq(a), Rect(a, a + 1)][b].side`, `b` not known | 1,082 | 273 |
| `[a, b].map(x => Sq(x)).reduce(...)` | 1,892 | 181 |

**An array written out in view needs no element fact.** Its items
are in view, and the loop over it is opened turn by turn.

**Not yet measured:** case `built`, where the array is made in a
loop and its length is not known. Before the mend its function
did not answer, so it had no figure. It is the first program
where an element fact could tell something: every item is a
`Sq`, and the read of `.side` in the second loop is told nothing
(72 reads of a type are told nothing while it is specialized).

### 25.5 A specialization that does not settle, found and not mended

`build(n, out) => if n == 0 then out else build(n - 1, [n])`,
specialized with 100,000 steps, spends them all and makes no
function. `specialize` then answers with its failure "limit", as
it does for any budget spent. (A program that applies that answer
is refuted, "what is applied is no function": that is the
program's to handle, and no fault.)

- It makes 1,235 instances before the steps are spent: 614 of
  `applied` at the two calls of the program's line, and 617 of
  `items_range`, in turns, each inside the one before. Each is
  made "knowing nothing", and none is met again as one made
  before.
- The same function with `out + 1`, or with `out.concat(out)`,
  in place of `[n]` settles and answers as written.
- It is the same on main before this mend. Not yet traced
  further.

So an array written out with an unknown in it, handed to the
function's own call, is specialized without end. The budget
holds it, and nothing wrong is answered.

### 25.6 Asks

1. **Is the specialization that does not settle (§25.5) traced
   and mended next, before element facts?** Recommended: yes. A
   loop that builds an array from what it is given is the plain
   way to make one, and element facts are about such arrays.
2. **Is case `built` taken, as one that arose?** Recommended:
   yes.

### 25.7 Terms introduced

No terms introduced.

### 25.8 Ruled, 2026-12-12

Both asks of §25.6 are confirmed as recommended. The
specialization that does not settle (§25.5) is traced and mended
next, before element facts. Case `built` stands.

## 26. Mended, 2026-12-13: what a writer makes of a value made anew is made anew

The specialization that does not settle (§25.5), traced and
mended as ruled in §25.8.

### 26.1 The cause

The standard language types an array written out through a field
writer: `[n]` is `array([n])`, which writes the type on the items.
The items are a structure written in the body, so the
specializer marks them as made during the specialization. What
the writer made of them was a new structure, and it was not
marked.

A structure not marked counts as a known argument. So the call
`build(n - 1, [n])` handed `[n]` over as known, though it holds
the unknown `n` of the body around it. Two such arguments are
alike only where they hold the same unknown, and each instance
has its own. So each call made an instance, inside the one
before, until the steps were spent.

A probe showed it at the call: the list of arguments was known
in part, its second entry a structure not marked, carrying the
field `type` and holding the parameter of the instance around
it.

### 26.2 The mend

`anewAs` in `next/kernel/machine.ts`, where a writer is applied
to a known value: what the writer makes of a value marked is
marked too. Nothing else changes. `[n]` is then an argument not
known that carries a field, as `out.concat(...)` already was.

### 26.3 Tests

Case `handed on` in `next/ext/standard/specialization-cases.ts`:
`build(n, out) => if n == 0 then out else build(n - 1, [n])`
under `shown(n, a) => build(n, [a])[0]`, called with 2 and 7, 0
and 7, 5 and 9. It holds what every case holds, and two
conditions of the trace: the specialization ends with a function
made, and fewer than 20 instances are made.

- With the mend: it prints 1, 7, 1 as the program as written
  does. The specialization ends in 672 steps with 10 instances.
- With the mend off: both conditions fail. The specialization
  spends its 100,000 steps.

### 26.4 Asks

No asks.

### 26.5 Terms introduced

No terms introduced.
