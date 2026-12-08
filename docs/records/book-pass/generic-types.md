# Generic types — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-08, on the
maintainer's word that generic types are the biggest challenge to
specialization by type, and are proposed before part 3 of
`docs/records/book-pass/claim-knowledge.md`. A proposal, ruled the
same day (§11). The second and third steps of its order are built:
§12 and §13.

## 1. The outcome wanted

A program writes `Array[Int]` and types of its own with a type
left open. The specializer finds the methods of an element as it
does of any value: with no search where the exact type is known
on the path. The number of types and of specialized instances
stays in proportion to the program.

## 2. What is there

**The present tree** (`docs/book/standard/type-system.md` §5 and
§6):

- A generic type is a function from arguments to a type.
  `Array[Int]` is the type it gives, and it gives the same one
  each time.
- An argument is a type or a value, as in `Vector[3]`.
- `Array` written where a type is asked means `Array[Any]`.
- A function's type is `Function[ParamTypes, ReturnType]`. A name
  in a signature that is bound to nothing is a type variable, and
  is bound at each call by matching the arguments.

**The new tree.** `Array` is one type and says nothing of its
elements. `p[i]` reads as `at(p, i)`, and `at` on a type refuses.
A signature with no body is `Function.of([Int, Int], Bool)`. There
is no `Any`, the type every value conforms to; the first step of
§8 adds it.

**The corpus** (`next/corpus/cases.json`, counted 2026-12-08 by
the texts that write a name and square brackets): `Array[Int]`,
`Array[String]` and `Array[Any]` in 23 places; `Future[Int]`,
`Future[T]` and `Future[Future[T]]` in 8; `Function[…]` in 2. No
text there defines a generic type of its own.

## 3. What a generic type is

**A function that gives a type.** Types are values, and a type is
known by its name. So a program can write one today:

    Box(T) => Type.define({item: T})

What is missing is three things.

- **The notation.** `Box[Int]` applies it: `at` on a generic type
  calls it with the arguments.
- **The name.** The type `Box[Int]` gives is named `Box[Int]`, so
  two uses give one type by the rule there is: one name, one
  type. Its member symbols are spelled from the generic's name,
  `Box::item`, and not from the applied name. So every `Box[…]`
  holds the same symbols.
- **The mark.** `Box` must be known for a generic type, since `at`
  goes by what it is handed. `Type.generic(T => spec)` gives one;
  the binding names it.

**What follows from one set of symbols.**

- `Box[Int]` conforms to `Box[Any]` by the rule of conformance
  there is: it holds a member under each symbol, and the field's
  type `Int` conforms to `Any`. No rule of variance is added.
- That is sound because a value is not changed in place. A
  `Box[Int]` read as a `Box[Any]` can have nothing put in it.
- A method of a generic type is one function for every argument.
  A record of which members are overridden is kept once for the
  generic type, not for each type it gives.

**`Array`** is the first generic type, built in: `Array[Int]`,
and `Array` alone for `Array[Any]`.

## 4. What `Array[Int]` says of an element

This decides most of what generic types cost.

- **It says the element conforms to `Int`.** That is what a field
  `x: Int` says of its value, and a type argument is a declared
  type like any other. An `Array[PositiveInt]` is then an
  `Array[Int]`.
- **It does not say the element's exact type.** So a read `xs[i]`
  from an array known only by its declared type gives a value
  with a conforming type, and its method is found as part 3 will
  have it.

**The exact types come from the path**, as for every value (the
maintainer's hypothesis, `claim-knowledge.md` §8). An array is
made by code on the path. What the specializer knows of an array
it did not see whole is then a short list: the exact types its
elements were made with. A loop over the array is specialized
for that list, case by case, and for one type there is one case
and no test.

That list is new. Today the specializer knows a value, or a field
of a value that is not known. It does not know "every element of
this is of one of these types". Carrying it is the kernel work
this proposal asks for, and it is the same fact part 3 needs for
a value that is one of several types.

**The other course** is that `Array[Int]` says each element is
exactly an `Int`. A read is then exact with no new fact. It costs
the rule above: an `Array[PositiveInt]` is no `Array[Int]`, and a
function over `Array[Int]` cannot be handed one. The maintainer
ruled that a constrained type may override its base's methods, so
the two arrays do differ in what `+` means, and this course is
consistent. It is not recommended: it makes the declared type do
the specializer's work, and every function over a collection
would be written for one exact type.

## 5. What a value carries, and what conformance costs

A value's type is written on it where it is made.

- **An array written out**, `[1, 2]`, is typed `Array[Int]` where
  each item's type is `Int`, and `Array` otherwise, as the present
  tree has it. That is one pass over the items where the array is
  made.
- **An array a method gives**, as `map` does, is typed `Array`:
  the method does not know what its function gives. A signature
  with a type variable (§6) would say.
- **`xs instanceof Array[Int]`** is one comparison of names where
  the value is typed `Array[Int]`. Where it is typed `Array`, each
  element is asked. That is a pass over the array at each call of
  a function that declares `Array[Int]`, in the code as written.

The pass is a claim like any other. Specialized where the array's
making is in view, it is decided and gone. The cost as written is
to be measured before the layout is kept.

## 6. Type variables

`first(xs: Array[T]): T` says the answer's type is the element's.
The present tree binds `T` at each call by matching.

Proposed in two steps.

- **First, none.** Generic types are applied to types that are
  written out. `Array[Int]` and `Box[String]` work; a function
  over any array declares `Array`. This covers every `Array[…]`
  of the corpus.
- **Then, variables.** A name in a signature that is bound to
  nothing is a type variable. At a call, the claim on the first
  parameter that mentions it binds it, and later claims and the
  answer's claim read it. Specialized from an entry, each call
  knows `T`, and there is one instance for each `T` met. `Future[T]`
  needs this.

A value as a type argument, `Vector[3]`, falls out of "a function
that gives a type". No text of the corpus uses one. It is left
until one does.

## 7. What to measure

For each step built, as `claim-knowledge.md` §5 has it, and three
figures more:

- the number of types a program makes, and of those the number a
  generic type gave;
- the number of instances the specializer makes of a function
  over a collection;
- a loop over an array of one exact type, and of two: steps for
  each element as written, specialized and by hand.

## 8. The order

Ruled (§11). Each its own pull request.

1. Constrained types: step 4 of `types-and-conformance.md` §11.
   Until a type conforms to `Int` that is not `Int`, a conforming
   type cannot be told from an exact one for a number, and neither
   §4 nor part 3 can be measured.
2. `Any`, and `Array[Int]`: `at` on a type; the name; an array
   written out typed by its items; conformance by name and by
   elements. The pass of §5 is measured here.
3. `Type.generic`: a generic type of a program's own.
4. Part 3 of `claim-knowledge.md`, with the list of exact types:
   one proposal and one mechanism in the kernel for a value that
   is one of several exact types and for a collection whose
   elements are.
5. Type variables in a signature.
6. The setter's record: step 5 of `types-and-conformance.md` §11.
   It rests on none of the above.

Then the census of the fifth trial.

`Function[…]` of the present tree is `Function.of` here; the two
texts of the corpus that write it are the acceptance stream's to
weigh.

## 9. Asks

No asks are open. Every ask of this proposal was ruled on
2026-12-08, in conversation, before its pull request opened (§11).

## 10. Terms introduced

- **Generic type** — a function that gives a type for each list of
  arguments, and the same type for the same arguments.
- **Type argument** — what a generic type is applied to.
- **Applied type** — the type a generic type gives, as `Array[Int]`.
- **Type variable** — a name in a signature that is bound to
  nothing, and stands for a type each call fixes.

Ratified 2026-12-08 (§11).

## 11. Ruled, 2026-12-08

The maintainer, in conversation.

- **`Array[Int]` says each element conforms to `Int`**; the path
  knows the exact types (§4).
- **One set of member symbols** for every type a generic type
  gives (§3).
- **`Type.generic(T => spec)`** is how a program writes one (§3).
- **An array is typed by its items where it is written out**, and
  `Array` where a method gives it, with the pass measured first
  (§5).
- **Type variables come after generic types**; a value as a type
  argument is left (§6).
- **The order is that of §8.**
- **The four terms of §10 are ratified.**
- **`at` on a type exists only for the notation** `Array[Int]`.
  It stays for now and may be reconsidered.

## 12. Built, 2026-12-08: `Any`, and `Array` applied to a type

The second step of §8.

**`Any`.** A type that asks for no member, by name or by symbol.
Every value conforms to it, and every type. It conforms to no type
but itself. A program is handed it by name, as it is handed `Int`.

**`Array[Int]`.** The notation `p[i]` reads as `at(p, i)`, as it
did. `at` handed a type asks the type's entry `at`, and `Array`
holds one. A type with none refuses: "Int is no generic type".

- The type is named `Array[Int]`, so two uses give one type.
- It holds the members of `Array` under the symbols `Array` has
  them, and one constraint: each element conforms to `Int`.
- It says `generic`, the name `Array`, and `args`, the type it is
  applied to. An array is a value whose type is `Array` or says
  `generic` is `Array`: indexing, `concat` and `Function.of` ask
  that.
- `Array[Any]` is `Array`.
- What is applied to is one type. `Array[3]` refuses.

**Conformance of two array types** reads no member. The types
applied to are compared: `Array[PositiveInt]` conforms to
`Array[Int]`, and each conforms to `Array`. A value typed `Array`
asked for `Array[Int]` has each element asked.

**An array written out** is typed by its items: `Array[Int]` where
each item's type is named `Int`, and `Array` where the items are
of several types, where there is none, or where an item carries no
type, as a capability does. An array a method gives is `Array`.

**`subtypeof`** asks whether one type conforms to another. Until
this step it compared two names. See the asks.

### 12.1 Measured

Steps for one call, over a call of a function with no types. The
array has 8 items and is bound once. `next/ext/standard/` was read
with the texts in the session's scratch directory; the method is
that of `next/ext/standard/specialized.test.ts`, the difference
between 110 turns and 10, over 100.

| The parameter | The array | Before | Now |
|---|---|---|---|
| `Array` | written out | 30 | 55 |
| `Array[Int]` | written out | | 120 |
| `Array[Int]` | given by `map`, no item | | 154 |
| `Array[Int]` | given by `map`, 8 items | | 324 |
| `Array[Int]` | given by `map`, 16 items | | 492 |
| none, `xs[3]` read | written out | 71 | 81 |

- **The pass is 21 steps an element**, over 154 for the call.
- **Typing an array where it is written out costs nothing until
  the type is asked.** A value's type is worked out where it is
  first read: making the array and handing it to a function with no
  types took 382 steps before and 382 now.
- **A plain `Array` parameter costs 25 steps more**, since the name
  of the value's type is no longer `Array`.
- **The 120** of an `Array[Int]` parameter is mostly the type made
  anew at each call: the name spelled and compared. Specialized,
  the type is written out once.
- The first cut compared two array types by their members, as any
  two types are: 1,169 steps for the plain `Array` parameter, and
  858 before the first element of a pass. So two array types are
  compared by what they are applied to.

**Specialized** (`specialized.test.ts`, the last test). A call
whose array is written out whole, or given by `map` from one
written out, leaves nothing but the answer; so does the same call
as written, which is worked out once. With one item not known:
675 steps as written, 333 specialized, and 518 for the same array
with no claim.

**Not measured:** the three figures of §7. The number of types a
program makes has no counter. The loop over an array of one exact
type and of two waits for the list of exact types (step 4 of §8):
until then the specializer knows nothing of an element it did not
see.

### 12.2 Held back

- **`Array.where(f)` and `Array[Int].where(f)`** give a type whose
  values cannot be read by place: a constrained type says nothing
  of `generic`. The first was so before this step.
- **`Function[…]`** is not built: `Function.of` writes a signature.
- **A value with no type**, as a capability, is refused by a
  parameter of type `Any`, as by every typed parameter: it has no
  type to ask.
- **An array of functions** is typed `Array[Function]` whatever
  their signatures: the items are compared by the name of their
  type.

### 12.3 Asks

All four were approved by the maintainer on 2026-12-08, in
conversation ("All four approved"). They stand as written.

1. **Keep the layout**: an array written out is typed by its
   items. Recommended. It costs nothing where the type is not
   asked, 25 steps where a plain `Array` is asked, and saves the
   pass where `Array[Int]` is asked.
2. **`subtypeof` asks conformance**, where it compared names. No
   test held the old meaning. Recommended: it is what `instanceof`
   asks of a value, asked of a type.
3. **An empty array written out is `Array`**, and conforms to
   every `Array[T]` by the pass, which asks nothing.
4. **Two test conditions changed.** `next/ext/standard/forms.main.alg`
   expected the type of `[10, 20, 30]` to be named `Array`, and
   now expects `Array[Int]`. The test "each type handed by name is
   bound" of `next/ext/standard/configuration.test.ts` expected 1
   to be of `Int` alone among the types handed, and now of `Any`
   too.

## 13. Built, 2026-12-08: `Type.generic`

The third step of §8.

**`Box = Type.generic(T => {item: T})`** gives a generic type, and
the binding names it. The function is handed a type and gives a
spec, as `Type.define` takes one, or a type.

- **`Box[Int]`** applies it. The type made is named `Box[Int]`, so
  two uses give one type.
- **Its member symbols are spelled from the generic type's name**:
  `Box::item`. So every type `Box` gives holds the same symbols.
- **It says `generic`**, the name `Box`, and `args`, what it was
  applied to. Nothing reads them yet but `Array`'s own rule (§12).
- **`Box[Int](3)`** makes a value, as a type defined does.
- **`Box` alone makes no value** and no value conforms to it: it
  holds no member.
- **A generic type may give a type of bits**:
  `Type.generic(T => T.where(f))`.

**Conformance adds no rule.** `Box[Int]` conforms to `Box[Any]`
because it holds a member under `Box::item` whose type conforms.
`Box[PositiveInt]` conforms to `Box[Int]`, and `Box[Int]` does not
conform to `Box[String]`. Two types `Array` gives are compared by
what they are applied to (§12); two types a program's generic type
gives are compared by their members.

`at` on a type now hands the type's entry `at` the type and what
stands in the brackets: the generic type's name is read when it is
applied, after the binding named it.

### 13.1 Measured

Steps for one call, by the method of §12.1.

| What is written at each call | Steps |
|---|---|
| a parameter `x: P`, `P` a type defined | 30 |
| a parameter `x: Box[Int]` | 500 |
| a parameter `x: BI`, with `BI = Box[Int]` bound once | 31 |
| a parameter `x: Box[Any]` handed a `Box[Int]` | 985 |
| `P(1).item - 1` | 446 |
| `Box[Int](1).item - 1` | 943 |
| `BI(1).item - 1` | 462 |

- **Applying a generic type costs about 480 steps** each time it
  is written: the function is applied and the type defined anew.
  The name alone would decide most conformances, but the type is
  made before its name is read: what the function gave is looked
  at first, to refuse what is no spec and no type.
- **Bound once, it costs what a type defined costs.**
- **Conformance by members**, where the names differ, is the 485
  more of `Box[Any]`.

**Specialized** (`specialized.test.ts`, the last test).
`item_of(Box[Int](a))`, with `item_of(x: Box[Int])`, takes 1,424
steps a call as written: the type is applied twice. Specialized it
takes 22, which is what the same call takes with a type defined.
The type is applied while specializing, and nothing of it is left.

### 13.2 Held back

- **One type argument.** The brackets hold one expression.
  `Pair[Int, String]` is not built. No text of the corpus writes a
  generic type of two.
- **A generic type that names itself**, as a list whose rest is a
  list, is not tried.
- **A type argument the members do not mention** changes the name
  and nothing else: `Tag[Int]` conforms to `Tag[String]` where
  neither holds a member of type `T`.
- **A record of the types a generic type gave** is not kept: each
  use makes the type anew, and two are one by their name.

### 13.3 Asks

Both were approved by the maintainer on 2026-12-08, in
conversation ("Both approved"). They stand as written.

1. **A function that gives a spec or a type.** The ruling wrote
   `Type.generic(T => spec)`. A type is accepted too, so that a
   generic type can draw another type or constrain one:
   `T => Type.define({item: T}, Shown)`, `T => T.where(f)`.
   Recommended.
2. **The cost as written stands for now**: 480 steps each time
   `Box[Int]` is written, and none where it is bound or
   specialized. The type could be made only when a member is
   read, at the cost that a function giving no spec is refused
   late. Recommended: leave it, and decide when part 3 is
   measured.
