# Generic types — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-08, on the
maintainer's word that generic types are the biggest challenge to
specialization by type, and are proposed before part 3 of
`docs/records/book-pass/claim-knowledge.md`. A proposal, ruled the
same day (§11): nothing here is built.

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
