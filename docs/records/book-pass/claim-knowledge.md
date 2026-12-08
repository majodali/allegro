# What a claim teaches the specializer — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-07. A proposal:
nothing here is built. It follows the ruling of 2026-12-07 in
`docs/records/book-pass/types-and-conformance.md` §14: narrowing
is a stopgap, and the specializer is to carry what a parameter's
claim says. It is built before step 4 of that record's §11.

## 1. What is there today

A parameter with a type, `f(n: Int) => e`, is read as

    then(claim(conforms(n, Int)), (n => e)(narrowed(n, Int)))

The claim is checked at each call. `narrowed` then writes the type
`Int` on the value, whatever type it had, and the body reads `n`
bound again to that. It does so for `Int`, `Float`, `String` and
`Bool` only, since the pull request of member symbols; for any
other type it gives the value back as it is.

The specializer does carry a claim along the path. What follows
a claim is evaluated knowing that the claim's expression is true
(`learnt` in `next/kernel/machine.ts`). That is all it learns. The
claim here is the expression "the type of `n` fits `Int`". The
search for a method asks another expression: "the members of the
type of `n`". Nothing connects the two, so the claim decides
nothing in the body.

Narrowing got round that. A field written on a value that is not
known is known in that field while specializing: `type_of` of
`narrowed(n, Int)` is `Int`, the method is found, and its body is
put in place. That is where the 44 steps of a specialized call
come from.

## 2. What was found with narrowing taken out

Measured 2026-12-07 on main after pull request #466, with
`narrowed` made to give its value back for every type. None of
this is committed.

- **`specialize` gives no function.** For `k(a: Int) => a + 1`
  and for `add(a: Int, b: Int): Int => a + b`, a budget of 100,000
  steps does not cover the work. `specialize` answers with its
  limit, which is no function, and calling that refuses: "what is
  applied is no function". Two tests of
  `next/ext/standard/specialized.test.ts` fail so.
- **A larger budget did not help in the time given.** At
  1,000,000 steps the same call had not come back after nine
  minutes, and at 5,000,000 not after eight. A run of 600,000
  steps takes seconds. The table below shows why.
- **The shape that runs away is the form's own.** Written by hand
  with no function in place, `k(a) => then(claim(conforms(a,
  Int)), a + 1)` specializes, and the function made answers 2 for
  1. With the function in place and nothing else, `k(a) => (x =>
  member(x, shown))(a)`, it does not end in the budget. With no
  search of members in that function, `(x => 7)(a)`, it ends. So:
  a function written in place, specialized where it is made, that
  searches the members of a type that is not known.
- **What the search costs where it does end was not measured.**

**The same in seven lines of Allegretto**, with no standard
language loaded:

    named(ms, name, i) =>
      if i == count(ms) then []
      else if key(ms, i) == name then ms[i]
      else named(ms, name, i + 1)
    mem(p, name) =>
      from(p, named(carried(p, `type, []).members, name, 0))
    from(p, e) => if count(e) == 0 then refuse("no") else e.f
    direct(a) => mem(a, `shown)
    in_place(a) => (x => mem(x, `shown))(a)

`specialize(direct, 2000)` gives a function. `specialize(in_place,
…)` gives its limit at each budget tried, and the time it takes
grows faster than the budget:

| budget, steps | answer | time |
|---|---|---|
| 2,000 | limit | 3.3 s |
| 20,000 | limit | 6.6 s |
| 60,000 | limit | 45 s |

About 3 s of each is loading. So there are two faults, not one:
the search is unfolded with no end where the function is written
in place, though it ends where it is called directly; and the
work done for a step grows with the steps already taken. The
second is why a budget of 1,000,000 did not come back.

So narrowing does two things today. It tells the specializer the
type. And it keeps the specializer away from a search it cannot
finish. Taking it out needs the second mended first.

## 3. Two sorts of knowledge

The maintainer's statement, 2026-12-07, which this proposal takes
as its rule:

- **An exact type.** The path knows the value's type is `T`
  itself. A method of `T` may be put in place: its body is
  expanded in the expression being specialized.
- **A conforming type.** The path knows only that the value's type
  conforms to `T`. Only the signatures of `T`'s members may be
  used: the types of the expression are derived and checked, and
  no body is expanded.

### 3.1 Where each comes from

An exact type is known:

- of a value made in view: a number or a text written out, and
  `P(3, 4)`. This works today, by the field written on the value.
- of a parameter at a call whose argument's type is exact. The
  specializer already makes an instance of a function for what is
  known of its arguments at a call, and an instance's unknown
  stands for what it was given there. So this is to work with no
  new rule; it is not tested for types.
- of a parameter whose declared type nothing else can conform to.
  Whether any type is so is asked below.

A conforming type is known of a parameter from its claim, and of
the answer of a method from the method's signature.

### 3.2 What each allows

| | exact | conforming |
|---|---|---|
| a method's body put in place | yes | no |
| the type of `n.m(…)` known | yes | yes, from the signature |
| a claim on that answer decided | yes | yes, where the signature says it |
| a member that is not there refused while checking | yes | yes |
| the search for the method at each call | gone | stays |

The right column needs signatures, which are step 3 of
`docs/records/book-pass/types-and-conformance.md` §11. So the
conforming half is built after step 3.

## 4. What is proposed

Three parts, in this order.

1. **The search that does not end.** Diagnose it and mend it in
   the kernel, with tests on small programs in
   `next/ext/specialize.test.ts`. The aim is that every function
   of §2 specializes with narrowing taken out, in a budget of the
   size it has today, and answers as written. Then the three
   codes are measured for each: as written, specialized, and
   written by hand. This part needs no ruling on types and can
   start now.
2. **Narrowing goes.** The parameter form keeps its claim and
   binds nothing again. The exact type reaches a function's body
   through the call, by the instances of §3.1. New tests hold a
   function with types called with an argument made in view, and
   one called from a function whose own parameter has a type.
   Measured the same way.
3. **The conforming type**, after step 3. The claim on a
   parameter gives the path the fact that its type conforms to
   `T`; a method called on it has the answer's type from the
   signature. How the fact reaches the search for a member is not
   designed here. Two ways are in view: the kernel learns it as a
   fact about the field read, or the standard language's own
   search asks a question the fact answers. Part 1 will show
   which the kernel can carry. A proposal of its own follows
   part 2.

### 4.1 What this is expected to cost

A function with types specialized by itself, with nothing known
of its arguments, knows only conforming types. Its methods are
then searched for at each call, as in the code as written. So the
figure of 44 steps for `add` specialized alone is expected to
rise, toward what the search costs. It is expected to be kept, or
bettered, where the function is specialized at a call that knows
the exact types. Neither figure is known until parts 1 and 2 are
built.

One rule would keep the figure for the types of bits, and is
asked below: a constrained type may add methods and may not
override a method of its base. Then a value that conforms to
`Int` has `Int`'s own `add`, and that body may be put in place
from a conforming type alone.

## 5. What to watch

The maintainer, 2026-12-07: every expression has its types
resolved to exact types at some point of the check phase; whether
specializing must unfold so many functions and branches to get
there that the program's size explodes is not known. §2 is the
first sight of it: one search of an unknown type's members,
inside one function written in place, did not end.

So each part reports, for each function it holds: the steps of a
call as written, specialized and written by hand; the steps
`specialize` itself took; and the parts left in the function
made.

## 6. Asks

1. **The order**: part 1 now; then step 3 (signatures); then parts
   2 and 3; then step 4. Recommended. The other order is parts 1
   and 2 now and step 3 after, which removes narrowing sooner and
   leaves the conforming half for later.
2. **May a constrained type override a method of its base?**
   Recommended: no. It may add methods. That keeps a method of
   `Int` known from a conforming type.
3. **May a function with types, specialized with nothing known of
   its arguments, cost what the search costs?** Recommended: yes,
   where the figures of part 1 show it; the figure that matters is
   the one at a call that knows the types.
4. **Is any type closed**, so that conforming to it is being of
   it? Recommended: none by rule for now; ask again with the
   figures of part 2.
5. **Ratify or strike the terms of §7.**

## 7. Terms introduced

- **Exact type**: what a path knows of a value when it knows the
  value's type is `T` itself.
- **Conforming type**: what a path knows of a value when it knows
  only that the value's type conforms to `T`.

## 8. Ruled, 2026-12-07

The maintainer, in conversation, on the five asks of §6.

- **The search is mended first.** One option the maintainer
  names: specialize only where the types are exact.
- **A constrained type must be able to override its base's
  methods.** The recommendation of ask 2 is not accepted. So a
  value that conforms to `Int` may have another `add`, and the
  rule of §4.1 that would have kept the figure for the types of
  bits falls: `Int`'s body is put in place only from an exact
  type.
- **Ask 3 is to be made clearer**; not ruled.
- **No type is closed.** Allegro has no way to close a type, as
  the `final` of a Java class does. None is added until there is
  a use for one.
- **Both terms of §7 are ratified.**

Then, 2026-12-08, on ask 3 restated:

- **It is accepted** that a function with types, specialized with
  nothing known of its arguments, still searches for its methods
  at each call. The maintainer: partial evaluation there still
  uses `Int`'s `+` to work out or check the type of the answer,
  "that's still something", but it is an evaluation and
  specializes the function little, and in this case not at all.
- **The mend of the search starts without waiting** for this
  proposal's pull request to merge.

Then, 2026-12-08, after the review of prior work
(`docs/records/book-pass/prior-work-review.md`):

- **The facts of a path are to be bounded.** What the bound is, is
  determined by tests. Which facts are dropped where the bound is
  reached is a strategy to be defined. Carrying across a call only
  what the callee's parameters claim is one such strategy, and is
  not ruled.
- **The two ways to find a method with a conforming type may be
  combined**: a test for the exact type, and a record of which
  members a type overrides. The effect of each is to be measured.
- **What to watch.** Whether specializing a function or a module
  early makes it simple enough that the round over the whole
  program is faster.

Then, the same day, the maintainer's hypothesis, to be tested and
not ruled:

- **Every exact type is found on a path from an entry point**:
  the program's main entry, and each entry an effect gives, such
  as input and output. If so, specializing a function or a module
  early adds nothing to the result, and partial evaluation from
  those entries is all that is needed. The maintainer suspects
  early specialization does not improve the whole.
- **It may shape what is done where a capability is missing**:
  the effect is not performed, and partial evaluation goes on
  after it.
- **How it is tested.** One program is specialized three ways:
  early only, from its entries only, and both. Each reports the
  steps `specialize` took, the steps of the run, and the size of
  what was made.
- **Where it may fail**, to be looked for: a value that is one of
  several types by a choice on data not known; a collection of
  several types; an effect whose answer is declared of a type
  others conform to; a recursive call where a type is among what
  is treated as unknown to keep the instances finitely many.

The maintainer's answers on where it may fail, the same day:

- **Several exact types at one place** are specialized case by
  case. A program has a small number of exact types, in the
  hundreds, and far fewer for any one parameter.
- **An effect may declare a conforming type; the code under it
  cannot.** That code is Allegretto data from which exact Allegro
  types are made, or host code that makes a typed value. Whether
  the second is to be allowed is not settled.
- **A recursive call should not forget what is known of types.**
  A program carries little of it, and types that grow across a
  recursion are very uncommon.
- **A program that defines types as it runs** is dealt with when
  one arises.
- **A library with no entry** has nothing specialized early, by
  this approach.

## 9. The cause of the search that does not end, 2026-12-07

Found by printing each instance the specializer makes, on the
seven lines of §2. Not mended.

Called directly, the search makes two instances of `named` and
ends: one for the count known to be 0, one for a count that is
not known, which then calls itself.

Inside a function written in place, the instance for the count
that is not known is treated as a function made during the
specialization, and is specialized where it is made, knowing the
facts in force there (`specializedWhereMade` in
`next/kernel/machine.ts`). What is made is kept by its list of
facts. Each turn of the search stands inside the two conditions
of the turn before, so the list is two facts longer each time: 0,
2, 4, 6 and on. No list is met twice, so the same function is
specialized again at each turn, with no end. Each fact is also
said again in the new specialization's terms at each turn, which
is why the work of a step grows with the steps taken.

So this is a fault in how a function made is kept, and not a
search that must be unfolded: the facts that grow are about
another turn's unknowns and decide nothing in the function. The
mend is part 1 of §4.

## 10. Built: a specialized instance written out is not specialized again, 2026-12-08

The first mend of part 1 of §4, in `next/kernel/machine.ts`.

A specialized instance, as it is written out in the block around
a function made, is noted. Where that block is evaluated again,
in the specialization around the one that wrote it, such a
function is not specialized where it is made: a specialization
made it already. That is the whole mend; it is one condition.

**What it does.** The seven lines of §2 written over a structure
(`member_direct` and `member_in_place` of
`next/ext/specialize.test.ts`) both specialize in a budget of
2,000 steps and answer as written:

| | `specialize` took | parts left | a run, made | a run, as written |
|---|---|---|---|---|
| called directly | 28 steps | 80 | 74 steps | 82 steps |
| in a function written in place | 62 steps | 102 | 70 steps | 86 steps |

With narrowing taken out by hand, `add(a: Int, b: Int): Int => a +
b` now specializes in its budget of 100,000 steps, and the
function made answers 3 and 7 as the one written does. What a
call of it costs was not measured.

**Test.** One new test in `next/ext/specialize.test.ts`. Run with
the condition taken out, it fails: the second case does not end.

**A second fault, found and mended the same day.** With narrowing
taken out, after one function with types had been specialized, a
later run in the same process whose claim on a parameter fails
printed nothing and refused nothing. A new process refused as it
should: "a claim that is not true".

The cause. While a function is specialized, a value of the
program that is first worked out then is noted as the program's,
with every value made meanwhile, so that a function in it is not
taken for one written in the body. The note was kept by the
specialization at hand only. A function made is specialized
inside the specialization of the body around it, and a value of
the program first worked out there was unknown to the body
around. Read again from that body, the methods of a type were
taken for functions written in it and specialized where they
were made, and the type's own entries kept what was made. A later
run read them.

The mend: the note is made for the specialization at hand and
for each one around it (`notedOfProgram` in
`next/kernel/machine.ts`).

Main was not known to be affected: with narrowing the search
that first reads those methods is not reached while specializing.

**Test.** One new test, first in
`next/ext/standard/specialized.test.ts`: a function written in
the shape a parameter's form writes, with no type written on the
value, specializes, answers as written, and a later run refuses
as it did. Run with the first mend taken out it fails on the
answer; with the second taken out it fails on the later run.

**Figures**, steps a call, measured as that file measures:

| | as written | specialized |
|---|---|---|
| the shape with no type written, one claim | 83 | 60 |
| `add` with types, narrowed as on main | 157 | 44 |

The two rows are not one function: the first claims one
parameter and no answer. It is the first figure for a function
specialized knowing only a conforming type. A function written
by hand for it was not measured.

**Left.** Narrowing is still in place. Taking it out is part 2
of §4.

## 11. Built: narrowing goes, 2026-12-08

Part 2 of §4. In `next/ext/standard/lib/standard.alg` the form of
a parameter keeps its claim and binds nothing again: `f(n: Int) =>
e` reads as `then(claim(conforms(n, Int)), e)`. `narrowed` is
gone. Nothing in the kernel changed: the exact type reaches a body
through the call, by the instances the specializer already makes.

**Figures**, steps for one call over a function that hands back
its first argument, measured 2026-12-08:

| The function | as written | specialized | by hand |
|---|---|---|---|
| `add(a: Int, b: Int): Int => a + b`, with narrowing | 157 | 44 | 34 |
| the same, narrowing gone | 133 | 80 | 34 |
| `seen(a, b) => add(1, 2)` | −17 | −17 | −17 |
| `known(a, b) => add(a, 1)` | 150 | 64 | |
| `boxed(a, b) => side_of(Sq(a))` | 456 | 22 | |
| `twice(a: Int, b: Int): Int => add(a, b)` | 219 | 106 | 80 |

A figure below nothing is a call that costs less than handing back
an argument. "By hand" for `add` is the function with each type
written on its value by hand, specialized; for `twice` it is `add`
specialized, which says the same.

- **With nothing known of the arguments** a function with types
  costs 80 steps specialized where it cost 44. The method is
  searched for at each call, as §4.1 expected and §8 accepts. As
  written it costs 24 steps fewer, since nothing writes a type.
- **Both arguments written out**: nothing is left but the answer.
- **An argument made in view**, of a type a program defines: the
  claim on the parameter is decided, the member is read with no
  search, and what is left is the claim on the field. 456 steps
  become 22.
- **From a function whose own parameters have types**: what the
  caller claimed is not claimed again by the function called. 106
  steps is 26 more than the function called costs alone. What the
  26 are is not examined.

**What this says of the maintainer's hypothesis** (§8). Where a
value is made on the path, its exact type is known and the search
goes: the rows of `seen` and `boxed`. Where a function is
specialized with an unknown of a declared type, the search stays:
the rows of `add`, `known` and `twice`. By the hypothesis that
second case does not arise from an entry: what an effect hands in
is made into a typed value by code on the path, so its type is
exact though its value is not known. That is the row of `boxed`.
For a number it is the "by hand" figure of `add`: the code that
makes the typed value writes `Int` on an unknown, and the call
then takes 34 steps specialized, with no search.

**Changed test conditions**, in
`next/ext/standard/specialized.test.ts`:

- Removed: a function with types specialized takes under 0.7 of
  68 steps. Held instead: under 90, and as written under 150 where
  it was under 300.
- One test is named again, since its name said narrowing. What it
  holds is as it was.

Approved by the maintainer, 2026-12-08. The same day: a proposal
for generic types is written before part 3.

**Tests.** One new: a call that knows the exact type of an
argument finds the method while specializing, over the four
functions of the table. No mend is behind it, so nothing was taken
out to see it fail; each figure is held against the same function
as written.

**Left.** A proposal for generic types, then part 3, the
conforming type. The 26 steps of `twice`.
The three-way measure of early specialization against
specialization from the entries (§8).

## 12. Part 3, proposed, 2026-12-08

The conforming type is proposed in a record of its own:
`docs/records/book-pass/conforming-type.md`.
