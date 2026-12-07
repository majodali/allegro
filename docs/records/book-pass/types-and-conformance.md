# Types and conformance — proposal

Status: proposed 2026-12-07; ruled in part the same day (§14). It answers the rulings of
sections 8.5 and 8.6 of `docs/records/book-pass/type-define.md`: a
document that defines types and conformance, with one rule of
conformance for interfaces, mixins, abstract types and concrete
types; an answer on how a member that overrides another is
defined, stored and compared; and a way for a type to draw one
name from two types. It describes what is proposed. Slice T4, as
merged, differs; §12 lists how.

## 1. The outcome wanted

One page that says what a type is, what a member is, what drawing
does, and when a value conforms to a type. Every sentence of it is
to hold of the build, and a test is to pin each.

## 2. What is ruled already

- A type is `{name, members}`. It carries no field of its own.
- Every member is a record that says its kind.
- Drawing a type copies its members in. Any number of types may be
  drawn. A type stores nothing about what it drew.
- `v instanceof I` holds by membership: the type of `v` holds each
  member of `I` as the definition `I` holds.
- `~T` asks names and types, for now.
- Conformance is to be one rule for every sort of type.
- A name drawn from two types is to work (section 8.6).
- The maintainer's direction of 2026-12-07, on this proposal's
  draft: a member is named by a symbol that says which type
  introduced it, as in the present tree. Two types that each
  introduce `x` contribute two members. A mechanism is needed that
  combines them into one member reached by both symbols. A
  computed member is a getter, and setters are to be considered.

## 3. Definitions

**Type.** A structure whose first two entries are `name` and
`members`. Nothing else about a type takes part in conformance.

**Member.** A record held in `members`. The record says its kind.

| Kind | Record | Meaning |
|---|---|---|
| field | `{kind, type}` | each value holds an entry of this type |
| method | `{kind, f, by, given}` | a function a value is handed to |
| computed | `{kind, get, set}` | read as a field, worked out by `get` |
| declared | `{kind, type}` | asked for, and not defined |

**Member symbol.** The name of a member. It is a symbol whose
spelling holds the name of a type and a base name: `A::x`. The
kernel gives one symbol for one spelling, so two members have one
symbol exactly where they have one type name and one base name.
The member symbol takes the place of the `from` entry that slice
T4 put on a record.

**Base name.** The part of a member symbol that a program writes
after a dot: the `x` of `c.x`.

**Introduced.** A type introduces a member where its spec writes a
base name that nothing it drew holds. The member's symbol is made
then, from the introducing type's name, and never changes: not
when the member is drawn, and not when it is defined again.

**Can be drawn.** A field, a declared member and a method with
`given` true can be drawn. A computed member and the four methods
written into every defined type (`new`, `invert`, `eq`, `shown`)
cannot.

**The same member.** Two members are the same member where they
have one member symbol. A function cannot be compared with a
function, so this is the only sameness there is.

## 4. Sorts of type are not kinds of type

There is one kind of type. The four sorts the ruling names differ
only in what their members are:

| Sort | Its members |
|---|---|
| interface | every member that can be drawn is declared |
| mixin | methods, no field |
| abstract type | at least one declared, at least one defined |
| concrete type | none declared |

A type is **abstract** where it holds a declared member. No value
of an abstract type is made. An interface is an abstract type.

A program writes an abstract type with `Interface.define`: a type
in its spec declares a member, and a function there is a method
that is given. Slice T4 accepts types only in that spec.

Today an interface holds a third entry, `interface`, and
conformance reads it. Under this proposal conformance does not read
it. §9 asks whether it stays.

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
- A declared member left undefined refuses in `Type.define`.

## 6. Overriding

The maintainer's question: does a member that overrides another
keep a reference to what it overrides, or do the rules of
conformance carry that alone?

**What the build does today.** `Q = Type.define({area: f2}, P)`
where `P` holds `area`. The spec's function takes the place of the
drawn one. The member keeps saying it is `P`'s: by `from: "P"` in
slice T4, by the symbol `P::area` here. Nothing of `P`'s function
remains in `Q`. A field may be written again only with the same
type.

**Three ways to store it.**

1. **The symbol alone (today).** The member says who introduced
   it. Conformance works: `Q` still holds `P::area`. One fault: in
   a diamond, `B` overrides `area` and `C` does not. `D` draws
   both. Both are `A::area`, so they are taken as one member, and
   the first one drawn wins without a word. The two functions
   differ and nothing can tell.
2. **The symbol and `by`.** `by` is the name of the type whose
   spec wrote this definition. The symbol says which member it is;
   `by` says which definition of it. Drawn twice with one symbol
   and one `by` is one member. One symbol and two `by`s is two
   definitions of one member: it refuses unless the spec defines
   the member. The refusal reads "Type.define draws area of A as B
   defines it and as C defines it".
3. **A reference to the overridden member.** The record keeps the
   record it replaced. This gives a chain to walk, and so a way to
   call the overridden function. It also stores, inside each
   member, part of what the type drew, which ruling 8.1 said a type
   does not store.

**Recommended: way 2.** It costs one entry on a record. It closes
the fault of way 1. It stores a name only. It needs no chain: a
program that wants `P`'s function writes `P.members.area.f`.

**What an override may be.** A function overrides a method. A
field written again must conform to the field's type. A method
does not override a field, nor a field a method. A member record
holds no signature, so a function of any arguments overrides any
method. That is a limit, stated in §10.

## 7. Conformance

**The rule.** A type `T` conforms to a type `U` where

- `T` and `U` have one name; or
- `U` holds at least one member that can be drawn, and `T` holds
  a member under the symbol of each.

A value conforms to `U` where its type does. `v instanceof U`, a
parameter `x: U`, a field of type `U` and the pattern `U(...)` all
ask this one question.

**Why it is one rule.** The second line is the rule. The first is
the case where it holds at once: a type holds its own members.
The build checks the name first, because that is the common case
and costs one comparison. So a call should keep its 165 steps;
the build measures it.

**What follows from it.**

| Program | Result | Today |
|---|---|---|
| `Q` drew concrete `P`; `q instanceof P` | true | false |
| `Q` drew `P` and overrode `area`; `q instanceof P` | true | false |
| `T` drew interface `I`; `t instanceof I` | true | true |
| `T` drew mixin `M`; `t instanceof M` | true | false |
| `T` wrote the names of `I` without drawing; `t instanceof I` | false | false |
| `B` drew `A`, `T` drew `B`; `t instanceof A` | true | true for interfaces |
| `p instanceof Q` where `Q` drew `P` and added a member | false | false |
| `E = Type.define({})`; `q instanceof E` | false | false |

I ran rows 2 and 8 in the present tree; it answers as the
"Result" column does. Its design says the same of the rest, by
D44 (declared inheritance dissolves into conformance); I have not
run them.

- **Conformance goes one way.** `Q` conforms to `P`; `P` does not
  conform to `Q` unless `Q` added nothing that can be drawn.
- **It passes along.** What conforms to `B` conforms to all `B`
  drew, since `B` holds those members.
- **A type that only draws is a second name for what it drew.**
  `Again = Type.define({}, P)` holds what `P` holds, so each conforms
  to the other.
- **A type with nothing to draw is conformed to by name alone.**
  That is the "at least one member" of the rule. Without it every
  value would conform to an empty type.
- **A value keeps its own type.** A parameter `x: P` handed a `Q`
  binds a `Q`.

**The built-in types.** A value of `Int` is not an object; the
kernel tells it by its kind. Today the methods of `Int` can be
drawn, and the old texts draw them: `Point = Type.define({x: Int,
y: Int}, Int)` is in `tests/mixins.alg` and
`tests/typed-types.alg`. Under the rule that `Point` would conform
to `Int`. The present tree says so: `p instanceof Int` is true,
`f = (n: Int) => n` accepts `p`, and `n + 1` then fails inside
with "Int.add: expected Bits, got Structure". A type that lets
that through is no check.

Recommended: the methods of a built-in type cannot be drawn.
Drawing `Int` is accepted and copies nothing in. The old texts
still read. `Int` then has no member that can be drawn, so by the
rule as written it is conformed to by name alone. No special case
is needed. One pinned refusal changes: `Type.define({x: Int}, Int,
String)` now refuses "draws add from Int and from String" and
would be accepted.

## 8. One base name from two types

```
A = Type.define({x: Int})
B = Type.define({x: Int})
C = Type.define({y: Int}, A, B)
```

`A::x` and `B::x` are two members. Neither `A` nor `B` knew of the
other, so nothing says their `x` means one thing. That is what
keeps `Meters = Type.define({v: Float})` apart from `Feet =
Type.define({v: Float})`.

### 8.1 Combining

**A combined member** is one record held under more than one
symbol. The spec combines by writing the base name:

```
C = Type.define({x: Int, y: Int}, A, B)
```

The spec's `x` matches the base name of `A::x` and of `B::x`. `C`
holds one field, under both symbols. A value of `C` holds one `x`,
and conforms to `A` and to `B` by the rule of §7 with no change to
it.

- Fields combine where the spec's type conforms to each drawn
  type.
- Declared members combine with what defines them, where that is
  of each type asked. Two interfaces that each ask `toString:
  Function` are satisfied by one function in the spec.
- Methods combine where the spec writes the function. Its `by` is
  the defining type.
- A field and a method do not combine.

The present tree's design says the same, in
D30 (member-symbol conformance): "one member definition may bind
to multiple symbols". Its build refuses the combination today.

An alternative is a form that names what it combines, such as
`x: both(A, B)`. It is longer, and it guards against a spec that
matches a drawn name by accident. Against that: a spec that writes
the base name of one drawn member already defines that member by
matching, and nobody has asked for a guard there.

### 8.2 Not combining

Ruled 2026-12-07 (§14). Where the spec does not write `x`, `C` as
first written holds three fields: `A::x`, `B::x` and `C::y`.

- `C(1, 2, 3)` makes a value. It holds two entries that a base
  name cannot tell apart, so the entries of a value are held under
  member symbols.
- `c.x` refuses: two members of `C` have that base name.
- `c[s]` reads one, where `s` is its member symbol. The case is
  rare and has no notation of its own.

How a program comes by the member symbol is not ruled. Proposed:
`A.symbol("x")` gives the symbol under which `A` holds the member
of that base name, so `c[A.symbol("x")]` reads `A`'s `x` of `c`.
Writing the spelling out by hand would tie a program to how a
symbol is spelled.

### 8.3 Reading a member by its base name

`c.x` finds the member whose base name is `x`, and refuses where
the type holds two.

`members` is keyed by member symbol, since a type may hold two
members of one base name. A combined member appears once for each
of its symbols. A read by base name must then find a member by
part of its key. How that is made cheap is for the build to settle
by measuring a call: slice T4 finds a member in one comparison of
symbols for each member passed.

### 8.4 Getters and setters

A computed member is a getter: `get` is handed the value, and the
member is read as a field is. A setter is its other half. A value
is not changed in place, so `set` is a function of the value and
the new entry that gives a new value.

Ruled 2026-12-07 (§14): a setter gives a new value. The record is
`{kind, get, set}`, and `set` is absent where the member cannot be
written. What notation calls `set` is
not proposed here: the standard language has no notation yet that
gives a value with one field changed, and a setter should be
written the way a field is. That is one ruling, to be made for
both.

## 9. `~T`, and what the marker is for

`~T` is a different question, asked by a different notation: does
the value hold each base name `T` holds, with a type that
conforms? It reads no symbol, so `Meters` conforms to `~Feet`. It
is for data that arrives with no declaration. It is not a second
rule of conformance.

With §7, nothing reads the `interface` entry of an interface but
the refusal "an interface draws interfaces only". With abstract
types (§4) that refusal goes: a type with a declared member may
draw any type. Recommended: the entry goes, and a type is `{name,
members}` with no exception.

## 10. Limits this leaves

- A member symbol holds the type's name, and a type is named by
  its binding. Two modules that each define a `Point` introduce
  the same symbols, and each `Point` conforms to the other. The
  mend is a type name that says its module.
- A member record holds no signature. An override of any arguments
  is accepted, and `~T` asks only that a method be a function.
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
  §7.
- One base name from two types refuses with no way to combine.
- A computed member is `{kind, f}`.
- The methods of built-in types are drawn.
- An interface holds an `interface` entry and draws interfaces
  only.

Test conditions that change: `q instanceof P` false becomes true
where `Q` drew `P`; the refusal "draws add from Int and from
String" goes; the refusal "an interface draws interfaces only"
goes. Each is stated on the pull request that builds it.

The cost in a call is not known. Slice T4 takes 165 steps. The
build measures each layout of §8.3 before one is kept.

The code of defined types leaves `standard.alg` for a module of
its own, in the pull request after.

## 12. Asks

1. Ratify the rule of §7, with "at least one member that can be
   drawn".
2. Rule on overriding (§6). Recommended: the symbol and `by`, no
   reference to the overridden member.
3. Rule on the built-in types (§7). Recommended: their methods are
   not drawn, so a type that draws `Int` does not conform to `Int`.
4. Combining (§8.1): ruled, §14.
5. Not combining (§8.2): ruled, §14. One thing is left: how a
   program comes by a member symbol. Recommended: `A.symbol("x")`.
6. The setter (§8.4): ruled, §14.
7. Rule on the `interface` entry (§9) and on abstract types (§4).
   Recommended: the entry goes, the spec of `Interface.define` may
   hold functions, and a type with a declared member may draw any
   type.
8. Ratify or strike the terms of §13.

## 13. Terms introduced

- **Member symbol** — the name of a member: a symbol whose
  spelling holds the introducing type's name and a base name.
- **Base name** — the part of a member symbol written after a dot.
- **Introduced** — a type introduces a member where its spec
  writes a base name that nothing it drew holds.
- **The same member** — one member symbol.
- **Combined member** — one member record held under more than one
  symbol.
- **Abstract** — a type that holds a declared member.
- **`by`** — on a method record, the name of the type whose spec
  wrote the definition.

## 14. Ruled, 2026-12-07

The maintainer, in conversation, on asks 4 to 6:

- **Not combined, a type holds each member apart.** The read is
  `c[x]` where `x` is a symbol; "since it's a rare case, it
  doesn't have a special syntax". `c.x` is refused where the
  members are not combined.
- **The spec combines by writing the base name.** "The simplest
  approach. We'll see how it holds up with use."
- **A setter produces a new value.** Programs are written without
  changing a value in place, and that is the right path now. A
  plan is wanted, for later, on how Allegro supports styles of
  programming that change values in place. It is not part of this
  proposal.

Asks 1, 2, 3, 7 and 8 are open, and the one thing left of ask 5.
