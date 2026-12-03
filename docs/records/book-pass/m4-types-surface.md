# The types extension's own surface — what the standard module holds beyond the forms

> **Status: proposed** — written 2026-12-03 by the review session.
> It is the second output of the decision review for milestone 4's
> types. The first, `docs/records/book-pass/m4-types-seam.md`, names
> the function each form of the notation calls. This one says what
> those functions work on: what a value carries, what a type is, and
> the names a program uses that are no form. Nothing is built.
>
> **Reader**: the maintainer, who rules §8, and the session that
> builds the standard module after.

## 1. What this is drawn from

The present tree's type system, read on 2026-12-03 by a sub-agent
and checked against code or a demo with `// expect:` lines where
this record says "today". Its sources: `docs/book/standard/type-system.md`,
`docs/book/standard/core-types.md`, `src/types-std.ts`,
`src/primitives.ts`, and the demos under `tests/` and `demos/`.

Three facts of the rebuilt kernel were checked by a run on
2026-12-03:

- A function can carry a field and still be called: a function
  written with `register`'s writer answers `carried` and applies as
  before.
- A value a function gives carries none of the function's fields.
- An entry keyed by a key a module declares with a `key` line is
  not counted by `count`, and is read by code that holds the key.

## 2. What a value carries

**One field, `type`, owned by the standard module.** It is made
with `register` and the rule that hands nothing on: what a
primitive gives carries no type. The function of the standard
module that called the primitive writes the type of what it gives.
So a value with no type is a value no function of the standard
module made, and reading its type says so.

| Written | The seam's call | The type written |
|---|---|---|
| `42` | ``literal(`int, bits)`` | `Int` |
| `1.5` | ``literal(`float, bits)`` | `Float` |
| `"x"` | ``literal(`text, bits)`` | `String` |
| `true` | ``literal(`truth, bits)`` | `Bool` |
| `[1, 2]` | `array([…])` | `Array[Int]` where every item has one type, `Array` otherwise, as today |
| `{a: 1}` | `object({…})` | `Object` |
| `(x: Int) => x` | `function_of([Int], R, …)` | `Function[[Int], R]` |
| `x => x` | none: see below | `Function` |

**A function with no annotation needs no call.** The seam left
this open. The proposal: `type_of(v)` reads the field, and where
there is none and `v` is a function, gives `Function`. No other
kind gets a type this way: bits do not say whether they are a
number or a text. This saves a call for every `=>` of a program,
and is the one place a type is not written.

## 3. What a type is

**A type is its constructor: a function that carries what the type
is.** `Point = Type.define({x: Int, y: Int})` gives a function of
two parameters. `Point(1, 2)` is an application like any other: no
form and no function of the seam stands between, and the
specializer opens it as it opens any call. What the type is — its
fields in order, its methods, the interfaces it draws — is a
structure in a second field the module owns, read by `member`,
`conforming` and `subtype`.

`Type` is a value of the module with one member a program calls,
`define`. `Type.define(spec, ...bundles)` reads the spec as today:

- an entry that is a function is a method, with `self` first;
- any other entry is a field of that type, in written order, and
  the constructor takes the fields in that order;
- a bundle is an interface the type draws, or a type whose methods
  it takes.

**Each call of `define` makes a type that is no other type.** Two
types of the same fields are two types, as today. An instance
carries its type in the field `type`; its fields are its entries.

**Left out of milestone 4**, each as today or less:

- laws (`law_*` entries, `Law.assume`, `Law.witness`): milestone
  5, with proofs;
- `construct`, `Type.distinct`, `readonly`: no text under `tests/`,
  `lib/` or `demos/` uses one;
- types with parameters of the program's own: deferred today, and
  here. `Array[Int]` and `Function[…]` are the module's.
- unions: deleted from the present tree already.

## 4. Members, methods and signs

**`member(p, name)`** looks in this order and gives the first:

1. a field of `p`'s type by that name: the entry of `p`;
2. a method of `p`'s type by that name: the method bound to `p`
   (ruled, seam §7);
3. otherwise it refuses: "no member `name` on `T`".

It looks on the type, not on the value: an entry of `p` that the
type does not name is not a member.

**``operated(`add, a, b)``** asks `a`'s type for the method `add`
and calls it with both. `Int`, `Float`, `String` and `Bool` are
types of the module whose methods call the shipped primitives and
write the type of what they give. **A type with no such method
refuses.** Today the present tree falls back to the primitive on
bits where a method is missing, against its own rule ("no implicit
fallback in typed operators"). The proposal follows the rule.

**Equality** is ``operated(`eq, a, b)``. A type that gives no `eq`
gets one: same type, and every field equal by its own type's `eq`.
That is a default the module writes into the type at `define`, not
a fallback at the call. A pattern's repeated name compares with it
(seam §8, ruling 4).

## 5. Interfaces, conformance and refinements

- `Interface.define(spec, ...bundles)` gives an interface: the
  members a type must have, each with its type. An interface is
  not called.
- A type conforms to an interface it drew as a bundle, and to no
  other: `conforms(v, I)` is declared, as today. `loose(I)` is the
  structural check, for `~I`.
- `subtype(S, T)`: the same type; or `S` refines `T`; or `T` is an
  interface `S` drew; or both are the same type with parameters
  and the arguments agree.
- `T & pred` is ``operated(`and, T, pred)``: the method `and` of a
  type gives a refinement of it. No form is added.
- `conforming(v, T)` at an annotation gives `v` or refuses. Where
  the specializer knows the answer the check is gone from the
  function made. Whether a failed check halts a build, as today,
  is the build's question and is not settled here.

## 6. Private members

Today `private(Int)` in a spec marks a member only the type's own
methods read, held by a mark the dispatcher plants while it runs
them.

The rebuilt kernel has a stronger thing: an entry keyed by a key
is reached only by code that holds the key. A private field can be
such an entry, and then nothing the standard module does is needed
to keep it private.

**The question this leaves.** A key is declared by a `key` line of
a module. I found no way in `next/ext/allegretto/forms.md` for a
program to make a key at a run, so `Type.define` cannot make one
for each type. Two ways:

- **(a) Privacy is the module's.** A module that wants private
  fields declares a key and writes the entry with it:
  `{x: x, [secret]: y}`. `private` is no word of the standard
  language. Every function of that module reads the field; no
  other does. Nothing is built for it. Recommended.
- **(b) Privacy is the type's**, as today. That needs a kernel
  primitive that makes a key at a run, and `private(…)` in a spec.
  A proposal to the kernel first.

## 7. What this costs

Every sign is a call of `operated`, a read of a field, a lookup of
a method and a call of it, where Allegretto has one primitive.
Every literal is a call. The proposal rests on the specializer
opening these where the types are known, which is
B-208 (specialization and partial evaluation made one).
Chunk N2b (the standard language's forms that have no pattern)
measures each form's program against its Allegretto equivalent.
Hand-written ideal: not written.

## 8. Asks

1. **The field and its rule** (§2): one field `type`, nothing
   handed on by a primitive.
2. **A function with no annotation needs no call** (§2).
3. **A type is its constructor** (§3), carrying what it is in a
   field.
4. **What is left out of milestone 4** (§3): laws, `construct`,
   `Type.distinct`, `readonly`, the program's own types with
   parameters.
5. **A missing method refuses** (§4), with no fallback to the
   primitive.
6. **A default `eq`** written into a type that gives none (§4).
7. **Private members** (§6): (a) the module's, by a key, or (b)
   the type's, with a new kernel primitive.
8. **The names of the module's types**: `Int`, `Float`, `String`,
   `Bool`, `Array`, `Object`, `Function`, `Type`, `Interface`, as
   today.

## 9. Terms introduced

No terms introduced.
