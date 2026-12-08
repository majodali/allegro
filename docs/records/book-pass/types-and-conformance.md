# Types and conformance — proposal

Status: proposed 2026-12-07 and ruled the same day (§14), its
terms ratified. It answers the rulings of
sections 8.5 and 8.6 of `docs/records/book-pass/type-define.md`: a
document that defines types and conformance, with one rule of
conformance for every sort of type; an answer on how a member that
overrides another is defined, stored and compared; and a way for a
type to draw one name from two types. It describes what is
proposed. Slice T4, as merged, differs; §11 lists how.

## 1. The outcome wanted

One page that says what a type is, what a member is, what drawing
does, and when a value conforms to a type. Every sentence of it is
to hold of the build, and a test is to pin each.

## 2. What is ruled already

From `docs/records/book-pass/type-define.md`:

- A type is `{name, members}`.
- Every member is a record that says its kind.
- Drawing a type copies its members in. Any number of types may be
  drawn. A type stores nothing about what it drew.
- `v instanceof I` holds by membership: the type of `v` holds each
  member of `I` as the definition `I` holds.
- `~T` asks names and types, for now.
- Conformance is to be one rule for every sort of type.
- A name drawn from two types is to work.

From §14 of this document:

- A member is named by a symbol that says which type introduced
  it.
- Members not combined are held apart; the spec combines by
  writing the base name; `A.symbol("x")` gives a member symbol.
- A setter gives a new value.
- The rule of conformance covers constraints and types whose
  values are not structures.
- A member that overrides another conforms to its signature.
  Functions get signatures.
- A built-in type can be extended, and a constrained type is the
  common way.
- An interface holds signatures and no implementation. An abstract
  type has no constructor. Both are types.

## 3. Definitions

**Type.** A structure whose first two entries are `name` and
`members`. Nothing else about a type takes part in conformance.
Today a type holds nothing else. Members of the type itself
(static members) may come later and would be held on the type;
no use asks for them yet, and this proposal leaves room for them
and does not define them.

**Member.** A record held in `members`. The record says its kind.

| Kind | Record | Meaning |
|---|---|---|
| field | `{kind, type}` | each value holds an entry of this type |
| method | `{kind, f, given}` | a function a value is handed to |
| computed | `{kind, get, set}` | read as a field, worked out by `get` |
| declared | `{kind, type}` | asked for, and not defined |
| constraint | `{kind, f}` | `f` holds of every value of the type |

The `type` of a declared member is a type, where a field is asked
for, or a signature (§7), where a method is.

**Member symbol.** The name of a member. It is a symbol whose
spelling holds the name of a type and a base name. No program
writes that spelling: `A.symbol("x")` gives the symbol under which
`A` holds the member of base name `x`. The kernel gives one symbol
for one spelling, so two members have one symbol exactly where one
type introduced them under one base name. The member symbol takes
the place of the `from` entry that slice T4 put on a record.

**Base name.** The part of a member symbol that a program writes
after a dot: the `x` of `c.x`.

**Introduced.** A type introduces a member where its spec writes a
base name that nothing it drew holds. The member's symbol is made
then, and never changes: not when the member is drawn, and not
when it is defined again.

**Can be drawn.** A field, a declared member, a constraint and a
method with `given` true can be drawn. A computed member and the
four methods written into every defined type (`new`, `invert`,
`eq`, `shown`) cannot.

**The same member.** Two members are the same member where they
have one member symbol. A function cannot be compared with a
function, so this is the only sameness there is.

**Kind of value.** What the kernel says a value is: bits, a
symbol, a structure, a function. A built-in type says which kind
its values are. A type with a field types structures. A
constrained type types what its base types.

## 4. Sorts of type are not kinds of type

Ruled (§14): interfaces and abstract types are just types. The
sorts differ only in their members:

| Sort | Its members |
|---|---|
| interface | signatures and declared fields; no implementation |
| mixin | methods, no field |
| abstract type | at least one declared; no constructor |
| concrete type | none declared |
| constrained type | its base's, and a constraint |

**Abstract** is not a mark on a type. A type that holds a declared
member cannot make a value, so it has no `new`.

**Writing them.** `Interface.define(spec)` reads each entry as
asked for. A type asks for a field. A function asks for a method
of that function's signature; its body is not used. `Function`
asks for any function. Functions stand in for signatures here
until a signature can be written with no body (§7).

Ruled (§14): an abstract type that is no interface is written
with `Type.define`. In the spec of `Type.define`, an entry that is a
signature declares a method. The type is then abstract, and
`Type.define` no longer refuses a declared member left undefined.
It refuses instead where a value is made: "Shape holds area asked
for and not defined".

Slice T4 gives an interface a third entry, `interface`. With the
above nothing reads it, and it goes (ruled, §14).

## 5. Drawing

`Type.define(spec, A, B)` copies in the members of `A` that can be
drawn, then those of `B`, then writes the spec's.

- A member drawn twice is one member where both have one symbol.
  This is the diamond: `B` and `C` each drew `A`, and `D` draws
  both.
- A spec entry whose base name matches a drawn member defines that
  member, under its symbol (§6). One that matches none introduces
  a member.
- Two drawn members with one base name and two symbols are two
  members. §8 says what a type may do with them.

## 6. Overriding

The maintainer's question: does a member that overrides another
keep a reference to what it overrides, or do the rules of
conformance carry that alone?

**What an override is.** `Q = Type.define({area: f2}, P)` where `P`
holds `area`. The spec's function takes the place of the drawn
one, under the same member symbol. Nothing of `P`'s function
remains in `Q`.

**What an override must be** (ruled, §14). Its signature conforms
to the signature of what it overrides (§7). A field written again
is of a type that conforms to the field's type. A method does not
override a field, nor a field a method. This is checked twice:
when the type is defined, and when conformance is asked.

**What the record keeps.** The maintainer is not convinced that
`from`, `by` or a reference to the overridden member adds
anything. Taking each:

- **`from`** is gone. The member symbol says which type introduced
  the member, and conformance needs exactly that: it is what makes
  `42 instanceof Printable` false. It is the member's name, not an
  entry on its record.
- **A reference to the overridden member** would give a chain to
  walk and a way to call the overridden function. No program in
  either tree asks for that. A program that wants `P`'s function
  can read it from `P`. It adds nothing conformance needs.
- **`by`**, the name of the type that wrote the definition, buys
  one thing. In a diamond, `B` overrides `A`'s `area` and `C` does
  not; `D` draws both. Both hold the member under one symbol with
  two functions, and functions cannot be compared. With `by` the
  build can refuse and ask the spec to choose. Without it, the
  order drawn decides.

Ruled (§14): no `by`. With signatures, each of the two
definitions is a lawful `area`, so either choice conforms. A rule
of order is enough: **the member drawn last stands**, as the
spec's stands over all that is drawn. If a real program is hurt by
a silent choice, `by` is one entry to add and changes no rule
here.

So the record of a method is `{kind, f, given}`, and the rules of
conformance carry the rest.

## 7. Signatures

A function written with types already carries them: its type
holds `params`, the type of each parameter in order, and
`returns`. That is its **signature**. A place with no type written
accepts every value.

**When a signature conforms** (ruled, §14). The signature `Over` conforms to
the signature `Base` where

- they take the same number of arguments, a rest parameter
  counting as one;
- each parameter type of `Base` conforms to the parameter type of
  `Over` in its place, so `Over` accepts at least what `Base`
  accepts;
- what `Over` returns conforms to what `Base` returns.

A place with no type conforms to nothing but a place with no
type, and everything conforms to it.

Here a type conforms to a type (§8, "Type to type"), since there
is no value to ask.

**Writing one with no body** (ruled, §14). `Function.of([Int, Int],
Bool)` gives the signature of a function of two `Int`s that gives
a `Bool`. It is a call, not a notation; a notation waits for use.
The plain `Function` stays the signature every function conforms
to.

**The first parameter of a method** is the value. Its type is not
compared: an override in `Q` takes a `Q`, where `P`'s took a `P`.

## 8. Conformance

**The rule.** A value `v` of type `T` conforms to a type `U` where
`T` and `U` have one name, or where all three hold:

1. **Kind.** `v` is of the kind of value `U` types.
2. **Members.** `U` holds at least one member that can be drawn,
   and for each field, method and declared member among them, `T`
   holds a member under its symbol. A field's type conforms to
   the type `U` has for it; a method's signature conforms to the
   signature `U` has for it.
3. **Constraints.** Each constraint of `U` holds of `v`. Where `T`
   holds the constraint under its symbol it is known to hold.
   Otherwise `v` is handed to it.

`v instanceof U`, a parameter `x: U`, a field of type `U` and the
pattern `U(...)` all ask this one question.

**Type to type.** `T` conforms to `U` where kinds agree, clause 2
holds, and `T` holds each constraint of `U` under its symbol. No
constraint is run, since there is no value. This is what a
signature and a field written again ask (§6, §7). It never says
yes wrongly. It says no to `Int & _ > 5` against `Int & _ > 0`,
which the present tree decides by reasoning about the constraints;
that is later work.

**Why it is one rule.** The three clauses are the rule. The name
is the case where they hold at once: a type holds its own members
and its own constraints. The build checks the name first, because
that is the common case and costs one comparison.

**What follows from it.**

| Program | Result | Slice T4 |
|---|---|---|
| `Q` drew concrete `P`; `q instanceof P` | true | false |
| `Q` drew `P` and overrode `area`; `q instanceof P` | true | false |
| `T` drew interface `I`; `t instanceof I` | true | true |
| `T` drew mixin `M`; `t instanceof M` | true | false |
| `T` wrote the names of `I` without drawing; `t instanceof I` | false | false |
| `B` drew `A`, `T` drew `B`; `t instanceof A` | true | true for interfaces |
| `p instanceof Q` where `Q` drew `P` and added a member | false | false |
| `E = Type.define({})`; `q instanceof E` | false | false |
| `PositiveInt = Int & _ > 0`; `5 instanceof PositiveInt` | true | not read |
| `0 instanceof PositiveInt` | false | not read |
| `n: PositiveInt`; `n instanceof Int` | true | not read |
| `Point = Type.define({x: Int, y: Int}, Int)` | refuses | accepted |

I ran rows 2 and 8 in the present tree; it answers as the
"Result" column does. Its design says the same of rows 1 to 7, by
D44 (declared inheritance dissolves into conformance); I have not
run the others there. The last row differs from the present tree,
as §8.1 says.

- **Conformance goes one way.** `Q` conforms to `P`; `P` does not
  conform to `Q` unless `Q` added nothing that can be drawn.
- **It passes along.** What conforms to `B` conforms to all `B`
  drew, since `B` holds those members and constraints.
- **A type that only draws is a second name for what it drew.**
  `Again = Type.define({}, P)` holds what `P` holds, so each
  conforms to the other.
- **A type with nothing to draw is conformed to by name alone.**
  That is the "at least one member" of clause 2. Without it every
  structure would conform to an empty type.
- **A value keeps its own type.** A parameter `x: P` handed a `Q`
  binds a `Q`.

### 8.1 Types whose values are not structures

A value of `Int` is bits. Its type is `Int` because the kernel
says it is bits of that sort, or because a type was written on it.
The rule holds of it as of any value: `5` conforms to `Int` by
name, and to another type by the three clauses.

**Extending a built-in type** (ruled, §14) is by constraint. The
old texts write `PositiveInt = Int & _ > 0`, and `Range =
Type.define({lo: Int, hi: Int}) & _.lo <= _.hi` for a structure.
`T & f` gives a type that holds each member `T` holds and one
constraint more, under a symbol the new type introduces. So:

- a value of `PositiveInt` conforms to `Int`: `PositiveInt` holds
  every member of `Int`, and `Int` has no constraint;
- a value of `Int` conforms to `PositiveInt` where the constraint
  holds of it: `Int` holds every member that can be drawn, and the
  constraint is run;
- making a value that fails the constraint refuses, as the old
  text `tests/invariant-demo.alg` pins of `SmallPos(0)`.

**A constrained type may add methods** (ruled, §14).
`Type.define(spec, PositiveInt)` with no field in the spec draws
the base and its constraint and adds the spec's methods. Its
values are still bits.

**A type with fields does not draw a type whose values are not
structures** (ruled, §14). `Point = Type.define({x: Int, y: Int},
Int)` refuses: "Type.define draws Int, whose values are no
structures, into a type with fields". Slice T3 accepts it and
copies the methods of `Int` in. The present tree accepts it too,
and there a `Point` conforms to `Int`: a parameter `n: Int`
accepts `p`, and `n + 1` then fails inside with "Int.add: expected
Bits, got Structure".

Six lines of two old texts write it: five in `tests/mixins.alg`
and one in `tests/typed-types.alg`. Their pins do not rest on what
was drawn from `Int`: with the `, Int` taken out, the present tree
prints both texts' pins as written (run 2026-12-07). The maintainer's word: "If we need to change
old tests let's arrange it." The old texts are the present tree's,
and copies of them are in the acceptance stream's corpus, so the
change is neither stream's to make alone. §11 says how it is
arranged.

## 9. One base name from two types

```
A = Type.define({x: Int})
B = Type.define({x: Int})
C = Type.define({y: Int}, A, B)
```

`A::x` and `B::x`, to give the two symbols a spelling here, are
two members. Neither `A` nor `B` knew of the other, so nothing
says their `x` means one thing. That is what keeps `Meters =
Type.define({v: Float})` apart from `Feet = Type.define({v:
Float})`.

### 9.1 Combining

Ruled (§14). **A combined member** is one record held under more
than one symbol. The spec combines by writing the base name:

```
C = Type.define({x: Int, y: Int}, A, B)
```

The spec's `x` matches the base name of `A::x` and of `B::x`. `C`
holds one field, under both symbols. A value of `C` holds one `x`,
and conforms to `A` and to `B` by the rule of §8 with no change to
it.

- Fields combine where the spec's type conforms to each drawn
  type.
- Declared members combine with what defines them, where that
  conforms to each type or signature asked. Two interfaces that
  each ask `toString` are satisfied by one function in the spec.
- Methods combine where the spec writes the function, and its
  signature conforms to each.
- A field and a method do not combine.

The present tree's design says the same, in
D30 (member-symbol conformance): "one member definition may bind
to multiple symbols". Its build refuses the combination today.

### 9.2 Not combining

Ruled (§14). Where the spec does not write `x`, `C` as first
written holds three fields: `A::x`, `B::x` and `C::y`.

- `C(1, 2, 3)` makes a value. It holds two entries that a base
  name cannot tell apart, so the entries of a value are held under
  member symbols.
- `c.x` refuses: two members of `C` have that base name.
- `c[A.symbol("x")]` reads `A`'s. The case is rare and has no
  notation of its own. `A.x` was considered as a shorthand and
  set aside: it would not serve for a member named `members`.

### 9.3 Reading a member by its base name

`c.x` finds the member whose base name is `x`, and refuses where
the type holds two.

`members` is keyed by member symbol, since a type may hold two
members of one base name. A combined member appears once for each
of its symbols. A read by base name must then find a member by
part of its key. How that is made cheap is for the build to settle
by measuring a call: slice T4 finds a member in one comparison of
symbols for each member passed.

### 9.4 Getters and setters

A computed member is a getter: `get` is handed the value, and the
member is read as a field is. A setter is its other half.

Ruled (§14): a setter gives a new value. The record is `{kind,
get, set}`, and `set` is absent where the member cannot be
written. What notation calls `set` is not proposed here: the
standard language has no notation yet that gives a value with one
field changed, and a setter should be written the way a field is.
That is one ruling, to be made for both.

### 9.5 `~T`, and the `interface` entry

`~T` is a different question, asked by a different notation: does
the value hold each base name `T` holds, with a type that
conforms? It reads no symbol, so `Meters` conforms to `~Feet`. It
is for data that arrives with no declaration. It is not a second
rule of conformance.

Nothing in this proposal reads the `interface` entry of an
interface. "No implementation" can be read off the members. The
entry goes (ruled, §14).

## 10. Limits this leaves

- A member symbol holds the type's name, and a type is named by
  its binding. Two modules that each define a `Point` introduce
  the same symbols. The maintainer's direction (§14): a type's
  name becomes a symbol with its module as the namespace. It is
  filed apart, as B-222 (a type's name is a symbol of its module).
- Type to type, one constraint is never found to follow from
  another (§8).
- A type that draws nothing and holds only computed members is
  conformed to by name alone.
- Member records are not values of a type `Member`. That waits for
  a cheaper way to carry a type.

## 11. What the build changes

Slice T4 as merged differs from this proposal in these ways:

- A member is found under its base name and says `from`; here it
  has a member symbol.
- `fits` has three branches: by name, by `from` for an interface,
  by names and types for `~T`. Here the first two are the rule of
  §8.
- No signature is compared anywhere.
- There is no constrained type; `Int & _ > 0` is not read.
- One base name from two types refuses with no way to combine.
- A computed member is `{kind, f}`.
- The spec of `Interface.define` accepts types only.

Test conditions that change: `q instanceof P` false becomes true
where `Q` drew `P`; the refusal "draws x from A and from B" goes;
the refusal "draws add from Int and from String" goes, as two
members held apart; the three tests of slice T3 that draw `Int` or
`String` into a type with fields now meet a refusal. Each is
stated on the pull request that builds it.

**The old texts.** Step 4 below refuses six lines of
`tests/mixins.alg` and `tests/typed-types.alg`. Before it, the
`, Int` is taken out of those lines in the present tree, by a pull
request the maintainer merges, as the freeze has it; the
acceptance stream's corpus follows from its own side. The pins of
both texts stay as written.

The cost in a call is not known. Slice T4 takes 165 steps. The
build measures before a layout of `members` is kept.

**The order** (ruled, §14), each its own pull request:

1. The module of its own for types (ruled, section 8.5 of
   `type-define.md`). No behaviour changes.
2. Member symbols, the one rule for members, combining and
   holding apart.
3. Signatures: compared at an override and in conformance;
   `Function.of`; functions in the spec of `Interface.define`.
4. Constrained types and kinds of value.
5. The setter's record.

## 12. Asks

No asks are open. Every ask of this proposal was ruled on
2026-12-07 (§14).

## 13. Terms introduced

Ratified 2026-12-07 (§14).

- **Member symbol** — the name of a member: a symbol that says
  which type introduced it and under which base name.
- **Base name** — the part of a member symbol written after a dot.
- **Introduced** — a type introduces a member where its spec
  writes a base name that nothing it drew holds.
- **The same member** — one member symbol.
- **Combined member** — one member record held under more than one
  symbol.
- **Kind of value** — what the kernel says a value is.
- **Signature** — the types of a function's parameters, in order,
  and of what it returns.
- **Constraint** — a member whose function holds of every value of
  the type.
- **Abstract** — a type that holds a declared member.

## 14. Ruled, 2026-12-07

The maintainer, in conversation. First, on the draft:

- **A member is named by a symbol**, as in the present tree. A
  symbol is a fully qualified name and says which type defined it,
  so it carries what `from` was asked to. `Meters` does not
  conform to `Feet`; it does conform to `~Feet`, where base names
  alone are compared.
- **Not combined, a type holds each member apart.** The read is
  `c[x]` where `x` is a symbol; "since it's a rare case, it
  doesn't have a special syntax". `c.x` is refused where the
  members are not combined.
- **The spec combines by writing the base name.** "The simplest
  approach. We'll see how it holds up with use."
- **A setter produces a new value.** Programs are written without
  changing a value in place, and that is the right path now. A
  plan is wanted, for later, on how Allegro supports styles of
  programming that change values in place. Filed as
  B-221 (styles of programming that change values in place).

Then, on the proposal as first opened:

- **`A.symbol("x")`** gives a member symbol. No program writes a
  symbol's spelling by hand.
- **The one rule must include type constraints, and types that are
  not structures.**
- **An override must conform to the signature of the original**,
  checked when the override is made and when conformance is
  tested. "The main thing we need to add is the ability to compare
  function signatures." Function signatures are to be added.
- **`from`, `by` and a reference to the overridden member** are
  not accepted as adding anything; to be discussed further if this
  proposal holds that they do. §6 now recommends none of them.
- **Extending a built-in type is required.** Where its values are
  not structures the approach differs slightly. The most common
  extension is a constrained type such as `PositiveInt`. The
  recommendation that the methods of a built-in type are not
  drawn is not accepted.
- **Interfaces and abstract types are just types.** An interface
  has no member implementation, only signatures. An abstract type
  has no constructor. An interface accepts a function today only
  for its signature, since no form for a signature exists yet.
- **Terms are ratified after these questions are final.**
- **A type's name should be a symbol too**, with its module as the
  namespace, which answers two types with one name. It is needed
  for exports, and perhaps for every top-level binding of a
  module. A separate issue:
  B-222 (a type's name is a symbol of its module).
- **Whether a type carries no field of its own** is not settled.
  Static members, if supported, may be members of the type object.
  It needs a use and is not a priority.

Last, on the nine asks of the revised proposal: "I agree with all
nine recommendations", with two words more.

- **The rule of §8** is ratified: kind, members, constraints.
- **No `by` and no reference** on a member record. In a diamond
  the member drawn last stands.
- **A signature conforms** as §7 has it.
- **`Function.of([Int, Int], Bool)`** writes a signature with no
  body, for now.
- **A constrained type** holds its base's members and a constraint
  drawn like any member. `Type.define(spec, PositiveInt)` may add
  methods.
- **`Type.define(spec, Int)` where the spec adds fields is not
  accepted.** This differs from the recommendation, which kept it.
  "If we need to change old tests let's arrange it."
- **An abstract type** holds a declared member and is written by a
  signature in the spec of `Type.define`.
- **The `interface` entry goes.**
- **The order of the build** is that of §11.

And on the two asks left:

- **The terms of §13 are ratified**, all nine. The maintainer's
  word was "All 13 ratified", read here as the terms of §13.
- **The review session takes the `, Int` out of the old texts**:
  "Yes go ahead with those edits". A pull request against the
  present tree, which the maintainer merges.

Then, on the asks of pull request #466 (step 2 of §11):

- **The members of a type are a structure of their own.** A member
  is found by its base name where that is unambiguous, and by a
  symbol; a listing gives no member twice. "I'd rather build a
  custom data structure type for `members` than have separate
  reading and listing structures." Built on the same pull
  request: §15.2.
- **The changed test conditions are approved.**
- **Narrowing is a stopgap.** A parameter's form already claims
  that the value conforms; the fault is the operation that then
  rewrites the value's type. The specializer is to carry what the
  claim says along the path instead, in two sorts: the value's
  type is exactly `T`, where a method's body may be expanded in
  place; or the value's type conforms to `T`, where only the
  signatures of `T`'s members may be used, to derive and check
  types. Until that is built, narrowing stands for the four types
  of bits. It is built before step 4 of §11, in a chunk of its
  own, and what a call costs where a parameter's type is a type a
  program defines is measured there.
- **The terms exact type and conforming type** name those two
  sorts; asked on the pull request, and not yet ratified.
- **What to watch.** The maintainer: every expression has its
  type declarations resolved to an exact type at some point of
  the check phase; whether specializing must unfold so many
  functions and branches to get there that the program's size
  explodes is not known. The code as written, the code
  specialized and a solution written by hand are to be compared
  at each step.

## 15. Built

### 15.1 Modules of their own, 2026-12-07

Step 1 of §11. The standard language is six modules where it was
three. Three are new, each moved out of
`next/ext/standard/lib/standard.alg` with nothing changed:

| Module | Holds | Imports |
|---|---|---|
| `methods.alg` | a method of a type by its sign; `shown`; `equal` | `types` |
| `conformance.alg` | `conforms`, `fits`, `loose` | `types` |
| `defined.alg` | `Type.define`, `Interface.define`, `type_named` | `conformance`, `methods`, `types`, `value` |

`standard.alg` imports the three and gives each function under
the name it had, so the notation's forms call what they called.
It is 41,364 bytes where it was 52,048.

- **Nothing a program can ask changes.** Every test passes as it
  was, but one: the test that the standard language is three
  modules now says six, and names them.
- **A call takes the steps it took**: 165, and 40 specialized.
- **`has_key` is written in each module that uses it**, one line,
  as the modules of `next/ext/lib/` each write their own.
- **Not moved.** Reading a member of a value (`member`, `applied`)
  stays in `standard.alg`: step 2 rewrites it for member symbols
  and moves it then. `narrowed` stays for the same reason.

### 15.2 Member symbols and the one rule, 2026-12-07

Step 2 of §11. Built in `next/ext/standard/lib/`: `members.alg`,
`types.alg`, `methods.alg`, `conformance.alg`, `defined.alg` and
`standard.alg`.

- **The members are one collection, of a module of its own**
  (`members.alg`, by the ruling of §14 on the pull request). It
  gives three reads: the member under a base name, where one
  member has it; the member under a symbol; and the members by
  place, each once. And it gives the writes: a member under a
  name, one in the place of another, one beside others of its
  base name, several combined into one, and every symbol
  respelled. The other five modules use these and do not read how
  the collection is laid out. The standard language is seven
  modules.
- **A member has symbols.** Each record of a field, a method or a
  declared member holds `symbols`, a list: the symbol of the type
  that introduced it under its base name, and more where a spec
  combined members. `from` is gone. `A.symbol("x")` gives the
  first.
- **One rule** (`fits` of `conformance.alg`). The two types have
  one name; or their kinds of value agree, the type asked holds a
  member that can be drawn, and the value's type holds a member
  under each symbol of each. The branch for interfaces is gone. So
  `q instanceof P` holds where `Q` drew `P`, for a concrete type,
  a mixin and an interface alike, and through what those drew.
- **A value keeps its own type.** A parameter `p: P` handed a `Q`
  binds a `Q`: `p.y` reads `Q`'s field and `p.area()` calls `Q`'s
  override.
- **Held apart.** `C = Type.define({y: Int}, A, B)` holds `A`'s
  `x` and `B`'s `x`. `C(1, 2, 3)` makes a value. `c.x` refuses: "x
  names more than one member of C". `c[A.symbol("x")]` reads one.
  Two methods are held apart the same way.
- **Combined.** `D = Type.define({x: Int, y: Int}, A, B)` holds
  one `x` under both symbols and conforms to both. One function
  defines a member two interfaces ask. One function stands for two
  drawn methods.
- **Drawn twice, the last stands.** A member asked for does not
  take the place of one defined.
- **A method written in** (`new`, `invert`, `eq`, `shown`) under a
  base name a drawn method has keeps that method's symbols too.

**Three things differ from what §3, §9.3 and §11 say. Each is
asked on the pull request.**

1. **How the collection is laid out.** §9.3 proposed keying by
   member symbol and left the layout to the build. Inside
   `members.alg` each member is held once: under its base name
   where it alone has that name, and under its own first symbol,
   saying its base name in `base`, where a type holds several
   apart. So a read by base name is one search of the names, a
   read by symbol passes each member once, and a listing is the
   entries in their order. Only `members.alg` knows this; it can
   change with no other module changed.
2. **The kind of value is brought forward from step 4**, for the
   four types of bits. `Int`, `Float`, `String` and `Bool` hold a
   third entry, `values`. Narrowing needed it: a function's form
   writes the declared type on a parameter so that a specialized
   function knows it. That is wrong for a `Q` handed as a `P`, and
   asking the value's own type undoes the specializing (the two
   tests of `next/ext/standard/specialized.test.ts` refused). So
   narrowing now writes the type only where it is a type of bits,
   which no other type conforms to but by name. The kind clause of
   the rule is built for the same four. So a type with fields that
   draws `Int` does not conform to `Int` already; the definition
   itself is still accepted until step 4. Ruled a stopgap (§14):
   it goes when the specializer carries the claim.
3. **A type of bits is three entries**, not `{name, members}`.

**Cost.** A call of a function with types takes 157 steps where
it took 165 (156 before the members had a module of their own). Specialized it takes 44 where it took 40, and
narrowed by hand 34 where it took 31. What a call costs where a
parameter's type is a type a program defines was not measured: no
test has one, and such a parameter is no longer narrowed.

**Left for later steps.**

- A declared member left undefined still refuses in
  `Type.define`, an interface still holds its `interface` entry,
  and "an interface draws interfaces only" still stands: step 3.
- No signature is compared: step 3.
- Constrained types, and the refusal of a type with fields that
  draws `Int`: step 4.
- `A.symbol("x")` gives a bare symbol, which has no type of the
  standard language: it can be handed to `c[…]` and not printed.
- Two types written with one spec and no name of their own have
  one name, and so the same symbols.

**Changed test conditions.**

- Removed: the refusals "Type.define draws add from Int and from
  String", "Type.define draws m from M and from N" and
  "Type.define draws x from A and from B". The first two are now
  members held apart; the third is combined by the spec.
- Three records written out in tests say `symbols` where they
  said `from`.
- The test of the list of modules says seven where it said six.

Those three records still write the layout out by hand, in the
texts of tests: a type made with no `Type.define`.

**Tests.** Five new in `next/ext/standard/types.test.ts`: the one
rule; members held apart and read by symbol; combining; the last
drawn stands; a type with fields that draws `Int`. Each was run
with its mend taken out and seen to fail.


### 15.3 Signatures and abstract types, 2026-12-08

Step 3 of §11. Built in `next/ext/standard/lib/`:
`conformance.alg`, `defined.alg` and `standard.alg`; and one rule
of `next/ext/lib/allegretto.alg`.

- **A signature is compared** (`signature_fits` of
  `conformance.alg`), as §7 rules it: the same number of
  parameters, each parameter type of the base conforming to the
  override's, and what the override returns conforming to what the
  base returns. A place with no type accepts everything and
  conforms only to a place with no type. A rest parameter counts
  as one, and both have one or neither has.
- **`Function.of([Int, Int], Bool)`** gives a signature with no
  body. It is a type, and its name spells it. A function conforms
  to it by its own signature: `lt instanceof Function.of([Int,
  Int], Bool)`, and a parameter `f: Function.of([Int, Int],
  Bool)`.
- **At an override.** A method written over a drawn method
  conforms to its signature, the first parameter apart. It refuses
  otherwise: "scale of P is Function.of([_, Int], Int) and is
  written as Function.of([_, String], Int)". A drawn method written
  with no types is overridden by any function.
- **A field written again** is of a type that conforms to the
  field's type. A type with the same name was asked before.
- **In conformance.** Under each symbol, the member the value's
  type holds agrees with the member asked: a field's type, a
  method's signature. A loose type compares signatures too.
- **An interface's spec holds functions.** A function asks for a
  method of its signature and its body is not read; `Function.of`
  asks the same with no body; `Function` asks for any function.
- **An abstract type.** In the spec of `Type.define` a signature
  asks for a method and defines none. `Type.define` no longer
  refuses a member asked for and left undefined. The type's `new`
  refuses: "Shape holds area asked for and not defined". A type
  that draws it and defines the member makes values.
- **The `interface` entry is gone.** An interface is `{name,
  members}`. "An interface draws interfaces only" stands, and now
  reads the members: each is asked for and none defined.
- **A member's name after a dot may be a reserved word.** `of` is
  reserved by the standard notation, so `Function.of` was not
  read. Allegretto's rule for a member after a dot now reads any
  word. This is a change to the base language's grammar; approved
  below.

**A function written with no types has no signature.** It conforms
to `Function` and to no signature, since the number of its
parameters cannot be asked: no primitive gives it. So `(a, b) => a
< b` does not conform to `Function.of([Int, Int], Bool)`, and it
does not override a method written with types. `(a, b): Bool => a
< b` does both. Ruled below.

**Ruled, 2026-12-08**, on the asks of the pull request:

- **A reserved word may name a member after a dot.** "There is
  value in allowing reserved words as member names, and I don't
  see a potential ambiguity issue."
- **A function with no types stays as built**: it has no
  signature. The maintainer's thought: it could be recorded with
  every parameter and what it returns of a type `Any`. That would
  give the number of its parameters. It still would not override
  a signature that says what it returns, since a place with no
  type conforms only to a place with no type. Kept as it is until
  a case asks for more.
- **The two changed test conditions are approved.**

**Left.**

- `Function.of` cannot write a place with no type, a default or a
  rest parameter.
- A signature in an interface or an abstract type writes the
  first parameter, which is the value, and nothing compares it.
  The texts here write `Object` for it.
- A field cannot be typed by a signature in the spec of
  `Type.define`: a signature there asks for a method. It can be
  typed `Function`.
- Type to type, a constraint: step 4.

**Changed test conditions.**

- Removed: the refusal "Type.define draws x from H and does not
  define it". The same program now defines an abstract type, and
  the test asks the refusal where a value is made.
- Reworded: "an entry of the spec of Interface.define is no type"
  now ends "and no function".

**Tests.** Four new in `next/ext/standard/types.test.ts`:
`Function.of` and conformance to it; an override and a field
written again; an interface that asks for signatures; an abstract
type. Each was run with its check taken out and seen to fail. The
reading of `Function.of` failed before the rule for a member's name
changed ("no reading").

### 15.4 Constrained types, 2026-12-08

Step 4 of §11, and step 1 of the order of
`docs/records/book-pass/generic-types.md` §8. Built in
`next/ext/standard/lib/`: `members.alg`, `conformance.alg`,
`defined.alg` and `standard.alg`.

- **A constraint is a member** of a kind of its own: `{kind:
  constraint, f, symbols}`. It is drawn like any member, and held
  under a symbol the type that wrote it introduces.
- **`T.where(f)`** gives a constrained type: each member `T`
  holds, and one constraint more. Its values are of the kind `T`'s
  are. A binding names it, as it names a type `Type.define` gives.
- **Conformance runs clause 3** of §8. A constraint the value's
  type holds under its symbol is known to hold. Any other is
  handed the value. So `5 instanceof PositiveInt` holds, `0
  instanceof PositiveInt` does not, and a parameter `n:
  PositiveInt` refuses 0. Type to type, each constraint must be
  held.
- **A constrained type makes a value of its own type.**
  `PositiveInt(7)` is a `PositiveInt`: it is made as the base
  makes a value, and the constraint is claimed of it. A type with
  no `new`, as `Int`, takes one value that conforms to it. Making
  a value the constraint does not hold of refuses.
- **A constrained structure**: `Range = Type.define({lo: Int, hi:
  Int}).where(r => r.lo <= r.hi)`.
- **A type that draws a type of bits, with no field in the spec**,
  is a type of bits: `Loud = Type.define({shout: …, add: …},
  PositiveInt)`. It holds the base's members and constraints, adds
  the spec's methods, and may override the base's. No method is
  written in for a record.
- **A value keeps its own type, and its own methods.** With `Loud`
  overriding `add`, a function `takes(n: Int): Int => n + 1`
  handed a `Loud` answers by `Loud`'s `add`. This is the ruling
  that a constrained type may override its base's methods
  (`docs/records/book-pass/claim-knowledge.md` §8), seen in a
  program. It is the case part 3 must specialize.

**The notation is not built.** `Int & _ > 0` is the form the old
texts write. It is a form of the standard notation that reads as
`Int.where(_ => _ > 0)`, and is left for a chunk of the notation.
`where` is this record's name for the function behind it; approved
below.

**The refusal is not built.** `Type.define(spec with fields,
Int)` is still accepted and still copies the methods of `Int` in.
Ten cases of the acceptance stream's corpus write it, counted
2026-12-08. It is refused when those have changed.

**Left.**

- Two constrained types with no name of their own and one base
  have one name, and so are one type. A binding names each.
- Type to type, one constraint is never found to follow from
  another (§10).
- A failed constraint refuses with "a claim that is not true", as
  every claim does. It does not say which constraint.

**Changed test condition.** `A = Type.define({}, String)` was a
type of structures, made with `A()`. It is a type of bits, made
with `A("ab")`. The test that a computed member is not drawn now
makes its value so, and holds that `A()` refuses for want of an
argument.

**Ruled, 2026-12-08**, on the four asks of the pull request: all
approved. `where` is the name of the function behind `Int & _ >
0`. The notation's form waits for a chunk of the notation. The
refusal of a type with fields that draws `Int` waits for the
corpus. The changed test condition stands.

**Tests.** Three new in `next/ext/standard/types.test.ts`: a
value of the base conforms where the constraint holds; a
constrained type makes values of its own type; a type that draws
a constrained type of bits.
