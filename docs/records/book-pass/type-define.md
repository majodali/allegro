# Types a program defines — proposal

> **Status: ruled 2026-12-06 — §8 holds the rulings.** Written by
> the review session. Slices T1 to T4 and the one collection of members are built: §9.
>
> **Reader**: whoever builds a slice of §4; §8 is read before §3.

## 1. The outcome wanted

A program of the standard language defines a type, makes values of
it, calls their methods, takes them apart in a pattern, and says a
type draws an interface. Three pinned texts of the present tree hold
it: `tests/typed-types.alg` (9 pins), `tests/interfaces.alg` (8) and
`tests/mixins.alg` (8). None runs today: `Type` is bound nowhere.

## 2. What is ruled already

From `docs/records/book-pass/m4-types-surface.md` §10, third round:

- A type is an object whose `type` is `Type`. Its fields in order,
  its methods and the interfaces it draws are its own entries. Its
  constructors are methods of it. A type with no constructor is
  abstract.
- `Point(1, 2)` is an application, and `applied` calls the
  constructor where what is applied is a type.
- `Type.define(spec, ...bundles)`: an entry of the spec that is a
  function is a method, with the value first; any other entry is a
  field, in written order. Each call makes a type that is no other.
- A type that gives no `eq` gets one: the same type, and every field
  equal.
- Conformance to an interface is declared: a type conforms to an
  interface it drew, and to no other. `~I` is the check by names.
- Left out: laws, `construct`, `Type.distinct`, `readonly`, a
  program's own types with parameters, private members of a type.

From `docs/records/book-pass/m4-types-seam.md` §9, 2026-12-06:

- `T{x, y: P}` takes a value apart by name; `T(P, Q)` by place,
  through the method `invert` of the type.
- `is T` compares with the type as a value; `is T{}` and
  `instanceof T` ask the type.
- The last parameters of a function may have a default, an
  expression of those before it.

## 3. What the build has to settle

The third round left two things to the build, and the work since
adds four.

### 3.1 The six types become objects of the type `Type`

Today `Int` is a structure with no type, written in Allegretto:
`{name, methods, computed}`. So `Int instanceof Type` cannot be
asked, and `when 5 is Int` is refused, not unfitted: the comparison
asks the type of `Int` and there is none.

Proposed: each of the module's types carries the type `Type`, and
`Type` carries itself. What a type holds stays as it is: `name`,
`methods`, `computed`. `Type` has an `eq`: two types are equal where
they are the same type. Then `is Int` is a comparison that works,
and `Int instanceof Type` holds.

### 3.2 What a defined type holds

`Type.define({x: Int, y: Int, sum: (self) => self.x + self.y})`
gives an object of the type `Type` with:

- `name`: see ask 3;
- `fields`: the names and their types, in written order;
- `methods`: the spec's functions, and those of each bundle drawn,
  and the ones the module writes in: `eq`, `shown`, `invert`, `new`;
- `computed`: none. A spec has no way to write one, as today;
- `draws`: the interfaces and bundles it drew.

### 3.3 Making a value

`Point(3, 4)` gives `applied(Point, [3, 4])`. `applied` finds that
`Point` is a type and calls its method `new` with the arguments.
`new` claims that each argument conforms to its field's type and
gives the entries, in order, carrying the type `Point`.

The third round asked for the constructor's name. Proposed: `new`.
A type that wants another constructor writes another function that
calls `new`. Several constructors under the one application are not
proposed.

### 3.4 Taking a value apart

`define` writes `invert` into the type: it gives the fields' values
in written order. So `is Point(a, b)` is the inverse of
`Point(3, 4)`, as ruled. `is Point{x}` already works on any value
that has entries.

### 3.5 Methods and the value

A method's first parameter is the value, under whatever name the
text gives it; the pinned texts write `self`. `p.sum()` is found by
`member` as today: a field first, then a computed member, then a
method bound to the value. A default of a later parameter reads the
first as it reads any parameter before it. So the ruling's "`this`
for methods" needs no word of its own.

### 3.6 Bundles, and a function of any number of arguments

`Type.define(spec, Int, MagMixin)` is written with one argument,
two or three. A function names a fixed number of parameters, and a
default does not reach this: the number is open.

Proposed: the last parameter of a function may take every argument
left, as a list. `called`, which fills in defaults, gathers them.
The form is ask 2.

A bundle is a type or an interface. Drawing a type takes its
methods. Drawing an interface says the type conforms to it. The
pinned texts also draw `Int` beside a record's fields
(`Type.define({x: Int, y: Int}, Int)`). I do not know what that is
meant to give, and no pin reads anything from it. It is ask 4.

### 3.7 Interfaces

`Interface.define({toString: Function})` gives an object of the type
`Interface`, and `Interface` is of the type `Type`, so
`Printable instanceof Type` holds. `v instanceof I` is true where
the type of `v` drew `I`. `~I` asks for the names, as built.

## 4. The cut

Four pull requests, each with its tests and the pins it holds.

| Slice | Builds | Holds |
|---|---|---|
| T1 | `Type`; the six types carry it; `eq` of a type | `Int instanceof Type`, `Type instanceof Type`, `is Int` as a comparison |
| T2 | a parameter that takes the rest; `Type.define` with fields; `new`, `invert`, the default `eq` and `shown` | `Point(3, 4)`, `p.x`, `is Point(a, b)`, `Point instanceof Type` |
| T3 | methods of a spec; a type drawn as a bundle | `tests/mixins.alg`, 8 pins |
| T4 | `Interface.define`; declared conformance | `tests/typed-types.alg`, 9 pins; `tests/interfaces.alg`, 8 pins |

## 5. What it will cost

Not measured. Two places will be:

- Every application asks whether what is applied is a type. Today
  it asks three kinds in turn; this is a fourth.
- A value made by `new` claims each field's type. The specializer
  removes a claim it can decide, as it does for a function with
  types.

Each slice reports the steps of a call and of a value made, beside
the figures before it.

## 6. Asks

1. **Ratify §3.1.** The six types carry the type `Type`, and `Type`
   has an `eq`.
2. **Rule the form of a parameter that takes the rest.**
   Recommended: three dots before the last parameter's name,
   `(spec, ...bundles) => e`. It cannot have a default and nothing
   follows it. The other way is no new form: `Type.define(spec,
   [Int, MagMixin])`, with the bundles written as a list. That
   changes the pinned texts.
3. **Rule what a defined type is called.** `Point =
   Type.define(…)` does not tell `define` the name `Point`, and a
   refusal wants to name the type. Recommended: the binding form
   hands the name where the value bound is a call of `Type.define`
   or `Interface.define`, written directly. A type made any other
   way is named by its fields. The other way is a name written in
   the call.
4. **Rule what drawing `Int` beside a record's fields gives**
   (§3.6). Recommended: nothing is taken from a type that has no
   method the record lacks a field for, and the text is accepted.
   If it means something in the present tree that a program relies
   on, say what.
5. **Ratify `new` as the constructor's name** (§3.3), with no
   second constructor under the one application.
6. **Ratify the cut** (§4).

## 7. Terms introduced

- **bundle**, as the present tree uses it: a type or an interface
  that a call of `Type.define` names after the spec, and draws.
- **rest parameter**: a last parameter that takes every argument
  left, as a list.

## 8. Ruled, 2026-12-06

The maintainer ruled the six asks of §6 and the terms of §7.

1. **§3.1 ratified.** The six types carry the type `Type`, and
   `Type` has an `eq`.
2. **The rest parameter is confirmed**: `(spec, ...bundles) => e`.
3. **A type's name: three ways are wanted, and the first is built
   now.**
   - *Now*: the binding form hands the name where the value bound
     is a call of `Type.define` or `Interface.define`, written
     directly. A type made any other way is named by its fields.
   - *Later*: a general rule, where any value can receive the name
     it is bound to. The way to build it is a method the binding
     form asks of the bound value's type; a value whose type has
     none is bound as it is. It is not built in slice T2.
   - *Later*: a form that defines a type, as there is a form that
     defines a function.
4. **Drawing one of the six types is refused until its meaning is
   known.** `Type.define({x: Int, y: Int}, Int)` refuses, and the
   refusal names the type drawn. Drawing a defined type or an
   interface is as §3.6 says. The clue the present tree gives:
   `docs/CHANGELOG.md` records that `Type.define(spec, X)` replaced
   `X.extend(spec)` at about 42 sites, by one mechanical change, so
   `Type.define({…}, Int)` is what `Int.extend({…})` became. In
   `src/types-std.ts`, `buildRecordType` copies every method of a
   drawn bundle into the new type, so the record receives `Int`'s
   `add`, `toString` and the rest, which read a number the record
   is not. No record says that was intended. The texts of
   `tests/typed-types.alg` and `tests/mixins.alg` that write it are
   therefore not accepted as written.
5. **`new` is the default constructor.** More than one constructor
   is wanted, and each is one of two things: another signature of
   `new`, which waits for the discussion of dispatch on more than
   one argument, or a function the type holds beside `new`. Neither
   is in the four slices.
6. **The four slices are ratified.** "Spec" means the structure
   passed first to `Type.define`.
7. **The terms bundle and rest parameter are ratified.**

### 8.1 What the arguments after the spec are for, 2026-12-06

The maintainer's word, after the rulings above: the arguments after
the spec are inheritance from other classes, interfaces and mixins.

- All three use one mechanism: the member definitions are copied in.
- More than one may be drawn.
- A type does not store what it drew. The build may keep it to save
  work, and nothing may read it as part of what the type is.

This changes §3.2 and §3.7. A defined type has no `draws` entry.
`v instanceof I` cannot ask what the type of `v` drew. It asks
whether the type holds each member of `I` as the very definition
`I` holds, which is what copying leaves. That is the present tree's
rule too (`docs/CHANGELOG.md`, C5.2c: conformance is membership).

### 8.2 Ruled, 2026-12-06: drawing any type is allowed

- **Ruling 4 is reversed.** A type of the module may be drawn like
  any other: `Type.define({x: Int, y: Int}, Int)` is accepted and
  the record receives `Int`'s methods. What it was meant to
  accomplish is still not known. Slice T3 builds it, runs the old
  texts that write it, and reports what breaks.
- **`v instanceof I` is confirmed** as §8.1 has it: the type of `v`
  holds each member of `I` as the very definition `I` holds.

Two questions the maintainer raised, with what each tree does
today:

- whether `~I` asks for names alone, or for names and types. Both
  trees ask for names alone: `structuralSubtypeof` of
  `src/types-std.ts` compares member names, and `fits` of
  `next/ext/standard/lib/standard.alg` does the same.
- whether a member's type must be the same type or may itself be
  checked for conformance, and so on down. The present tree
  compares no member's type on either path.

**Ruled the same day, for now, to be reviewed against real uses:**

- `~I` asks for names and types.
- A member's type must be the same type, except where the type `I`
  asks for is itself an interface. There the member's type is
  checked against that interface as it was written: `J` asks that
  the type drew `J`, and `~J` asks names and types again, one level
  down.
- `instanceof I` compares no member's type: holding the very
  definition includes its type.

Slice T4 builds these.

### 8.3 Ruled on pull request #460, 2026-12-07

- **The two changed test conditions of slice T3 are confirmed**
  (§9.3): a bundle that is no type refuses, and a spec's entry that
  is no type and no function refuses.
- **`from` is accepted**: a method's name and its `from` stand for
  its definition, since a function cannot be compared with one.
- **One `members` collection, in a pull request of its own.** A
  type is to hold one collection of members in place of `fields`,
  `methods`, `computed` and `given`: a field's entry is its type,
  and a method's entry is of one of two kinds, with `from` or
  without. One lookup then finds a member, a name cannot be a field
  and a method, and what a type gives is its entries that carry
  `from`. Slice T3 merges as built first. The slice that does this
  comes before T4 and reports the steps of a call.

### 8.4 Ruled on pull request #461, 2026-12-07

- **Every member is a record that says its kind.** The first build
  of the one collection held a method a type defines as the bare
  function, and told the kinds of entry apart by their shape. The
  maintainer: "I was assuming all items in `members` would be
  records that are subtypes of a type `Member` or similar, so they
  could include modifiers and other information - I'm not a fan of
  duck-typing in a formal model." So no entry is a bare function or
  a bare type, and no reader asks what shape an entry has.
- **The two changed test conditions and the changed claim of that
  pull request are accepted** (§9.4).

### 8.5 Ruled on pull request #462, 2026-12-07

- **One rule of conformance.** `instanceof` works the same for
  interfaces, mixins, abstract types and concrete types, by one
  logic. Slice T4 has two: an interface by membership, any other
  type by name. That is to be mended.
- **A document that defines types and conformance** is to be
  written first, since the type system rests on it. It is to
  settle how a member that overrides another is defined, stored and
  compared: whether it keeps a reference to what it overrides, or
  the rules of conformance carry that alone.
- **The types get a module of their own.** In general a module is
  as small as it can be with no dependency that goes round, as the
  units of the present tree are. The code of defined types and
  interfaces leaves `next/ext/standard/lib/standard.alg`.
- Ask 3 of that pull request, a field drawn from two types, is not
  ruled: the maintainer asked for an example.

### 8.6 Ruled on pull request #462, 2026-12-07

- **Slice T4 merges as built.** Its two rules of conformance are
  accepted as wrong for now. The document on types and conformance
  settles them.
- **A name drawn from two types is to be supported.** `A =
  Type.define({x: Int})`, `B = Type.define({x: Int})`, `C =
  Type.define({y: Int}, A, B)` refuses in this slice. That exact
  case of drawing from more than one type must work. The document
  says how.
- **Whether `from` is worth having on a field is open**, and the
  same is to be asked of a method. The document decides both.

## 9. Built

### 9.1 Slice T1, 2026-12-06

Each type of the standard language is a value of the type `Type`,
and `Type` is its own type. §3.1 and ask 1 say six types. The module
holds nine: `Int`, `Float`, `String`, `Bool`, `Array`, `Object`,
`Function`, `None` and `Error`. All nine are of the type `Type`. The ruling
against drawing "one of the six" (§8, ruling 4) is read as all nine.

- **Where.** `next/ext/standard/lib/types.alg` holds `Type` and its
  own `type_of`. A program reads the name `Type` as it reads `Int`.
- **A type carries no field.** The first build wrote the type
  `Type` on each type as a field. A call then took 361 steps for
  281, and 46 for 40 specialized: a field on a value is handed to
  every primitive that reads the value, and a call reads its types.
  So a type stays a structure with no type, as it was, and
  `type_of` knows it by its shape: its first entries are `name` and
  `methods`. That case is looked at last, after a value that
  carries a type and a function. `next/ext/standard/lib/value.alg`
  is not changed.
- **Not mended.** `Int.name` gives a text with no type, as before
  this slice: `print(Int.name)` refuses. Slice T2 decides how a
  type's entries are read.
- **Equal.** Two types are equal where they have one name. That is
  how every comparison of types in the module already works. Slice
  T2 has to revisit it: two defined types can be given one name.
- **What now holds.** `Int instanceof Type` and `Type instanceof
  Type` are true, and `5 instanceof Type` is false. `Int == Int` is
  true, and `Int == 5` is false where it was a refusal. `when v is
  Int` fits the type `Int` alone, and `is Int{}` fits a number, as
  ruled. `t: Type = String` is accepted.
- **Cost.** Measured: the steps of a call stay 281 and 40.

### 9.2 Slice T2, 2026-12-07

`Point = Type.define({x: Int, y: Int})` gives a type, and
`Point(3, 4)` a value of it.

- **What the type holds.** `name`, `methods`, `computed` and
  `fields`, the spec. Its methods are `new`, `invert`, `eq` and
  `shown`. There is no `draws` (§8.1).
- **Making a value.** A type applied is its method `new`, handed
  the type and then the arguments. `new` refuses a wrong number of
  arguments by name ("Point takes 2 argument(s), and 1 are
  written") and claims that each conforms to its field's type. The
  value holds the entries in the spec's order and carries the type.
  `Int(3)` refuses: "no new on Int".
- **Reading a field.** `p.x` looks at the type's computed members,
  then its methods, then the value's entries. §3.5 says a field
  first. The order differs only where a method has a field's name;
  slice T3, which adds methods, refuses that spec.
- **Equal and shown.** Two values are equal where they are of one
  type and each field is equal. A value shows as `Point(3, 4)`.
- **Patterns.** `is Point(a, b)` and `is Point{y}` both work with
  what was built before: `invert` gives the fields' values in order.
- **The name.** Allegretto's own binding line is kept, and its tree
  is reworked: where the value bound is `Type.define(…)` written
  directly, the type is given the binding's name. A type defined
  anywhere else is named by its fields: `{a: String}`. A type keeps
  its name under a second binding.
- **Where `define` is.** `Type` of `standard.alg` is `Type` of
  `types.alg` with one entry more, `define`. A type's entries are
  read as a module's are, so a function a type holds beside `new`
  is an entry too (§8, ruling 5).
- **The rest parameter.** `(x, ...rest) => e`, in a function
  written with or without a name. The function carries `rest`, the
  number of parameters before the last, as the first entry of its
  type, where `defaults` is for a function with defaults. So no
  function has both: a default beside a rest parameter is refused.
  A rest parameter that is not the last is refused.
- **Bundles.** `Type.define(spec, Int)` refuses: "Type.define draws
  no bundle yet". Slice T3 lifts it. A spec's entry that is no type
  refuses, so a method in a spec waits for T3 too.
- **Not settled.** Two types are equal where they have one name
  (§9.1). Two definitions bound to one name in two modules are
  therefore one type to every comparison. Nothing in this slice
  mends it.
- **Cost.** A call of a function with types takes 284 steps where
  it took 281, and 40 specialized as before: a call now asks
  whether the function has a rest parameter.

### 9.3 Slice T3, 2026-12-07

A spec's function is a method, and the arguments after the spec are
drawn. `tests/mixins.alg` prints its 8 pins as it is written.

- **A spec's entries.** A type is a field and a function is a
  method. Anything else refuses.
- **Drawing copies members in** (§8.1). The fields of each bundle
  come first, in the order the bundles are written, then the spec's
  own. So `Q = Type.define({z: Int}, P)` is made by `Q(x, y, z)`.
  The methods of each bundle are copied too.
- **What a type gives.** A type holds `given`: each method a type
  that draws it receives, with `from`, the name of the type whose
  spec first wrote it. A function cannot be compared with a
  function, so `from` and the method's name say which definition a
  method is. This is not a list of what the type drew: a method
  drawn through two types has one `from`. A type of the module
  gives every method it holds. A defined type gives what its spec
  wrote and what it drew, and not the `new`, `invert`, `eq` and
  `shown` written in for it. That is why `Type.define({x: Int, y:
  Int}, Int, MagMixin)` is accepted.
- **Refused.** A name drawn from two types with two `from`s: "Type.define
  draws add from Int and from String". A field drawn or written as
  two types. A name that is a field and a method of one type, which
  settles the order of §9.2. A bundle that is no type.
- **The spec wins.** A method the spec writes under a name it draws
  takes the drawn definition's place and keeps its `from`. A spec
  that writes `eq` or `shown` has its own; any other record has the
  ones written in, also where it draws `Int`.
- **What drawing `Int` gives** (§8.2 asked what breaks). No pin of
  `tests/mixins.alg` breaks. The record is made, shown and compared
  as a record. `Int`'s methods are on it and refuse when called:
  `p + p` gives "no + of Int and Point", and `p.toString()` gives
  "int.text takes an integer of 64 bits". No text found reads
  anything from the drawn `Int`.
- **When a refusal shows.** A definition is worked out when the
  type is first read, not where it is bound: a type that no line
  reads refuses nothing. That is how every binding of the language
  behaves.
- **Not built.** `q instanceof P`, where `Q` drew `P`, is false:
  conformance by membership is slice T4. A computed member of a
  type of the module is not drawn.
- **Cost.** Nothing in a call of a function: `applied` and `called`
  are not changed.

### 9.4 One collection of members, 2026-12-07

Ruled in §8.3 and §8.4. A type is `{name, members}`. This replaces
§9.1 to §9.3 wherever they say `methods`, `computed`, `fields` or
`given`.

- **The entries.** Each is a record whose first entry is its kind:
  - `{kind: field, type}`: the value holds an entry of that name,
    of that type.
  - `{kind: method, f, from, given}`: `f` is the function, `from`
    names the type that defines it, and `given` is false of the
    four written in for a record, which are not drawn.
  - `{kind: computed, f}`: a function of the value, applied when
    the member is read.
- **Not a type `Member` yet.** The records are structures with no
  type. A value that carries a type costs a step at every read
  (§9.1), and a call reads its type's members. The three kinds are
  the subtypes; making them values of a defined type waits for a
  cheaper way to carry one.
- **`from` is written in every method**, the type's own among
  them. A type named by its binding has its own methods' `from`
  rewritten to the new name, as slice T3 did.
- **One lookup.** `p.x` finds the entry under the name and its kind
  says what to do. The order of §9.2 is gone: a name is one member.
- **A field and a method under one name refuse**, wherever the two
  come from: the spec, a type drawn, or the four written in. So
  `Type.define({eq: Int})` refuses.
- **The fields of a type** are its members of the kind field, in
  order. `new` counts them when it makes a value; nothing is kept
  beside the members.
- **The nine types of the module** have the same shape. Their text
  writes a method as its function alone and `members_of` of
  `next/ext/standard/lib/types.alg` makes the record, once, when
  the module loads.
- **A type's shape**, by which `type_of` knows it, is now a
  structure with no type whose first entries are `name` and
  `members`.
- **Two test conditions change, and one claim** (accepted, §8.4). A
  test pinned that a computed member is found before a method of
  the same name; a type cannot hold both now, and the test pins
  that a computed member is read by its name. The claim that
  `Array` holds one computed member and five methods is now that it
  holds six members, `length` of the kind computed and `slice` of
  the kind method; and so for `Object`.
- **Cost.** A call of a function with types takes 250 steps where
  it took 284, and 40 specialized as before; narrowed by hand, 184
  for 202, and 31 specialized. With a method held as a bare
  function the figure was 249.

### 9.5 Slice T4, 2026-12-07

`Interface.define(spec)` gives an interface. `tests/typed-types.alg`
prints its 9 pins and `tests/interfaces.alg` its 8, each as it is
written.

- **An interface is a type** that holds a third entry,
  `interface`, beside its name and its members. Each member is
  `{kind: declared, type, from}`: asked for, and not defined. So
  `Printable instanceof Type` holds. A program reads the name
  `Interface`.
- **A field has `from` too**, as a method has: every member that
  can be drawn says which type defines it.
- **Drawing an interface.** Its members are copied in as asked for.
  The spec then defines each: a function where `Function` is asked,
  or a field whose type conforms to the type asked. The member
  keeps the interface's `from`. A member left asked for refuses:
  "Type.define draws x from H and does not define it". Only the
  spec defines a member asked for; a field of the same name drawn
  from another type is a name from two types, and refuses.
- **`v instanceof I`** holds where the type of `v` holds each
  member of `I` with the `from` that `I` has for it (§8.2). The
  same names written without drawing do not conform: `42
  instanceof Printable` is false.
- **An interface draws interfaces only.** `B =
  Interface.define({y: Int}, A)` holds `x` from `A`, so a type that
  draws `B` conforms to `A` as well.
- **`~I` asks names and types** (§8.2, for now). A method's type is
  `Function`, a field's is its own, and a computed member has no
  type written, so its name is enough. The type asked is conformed
  to as it is written: `J` by drawing, `~J` by names and types
  again.
- **A parameter typed with an interface** keeps the value's own
  type, as one typed with a loose type does.
- **A change to slice T3.** A field drawn from two types was one
  field where the two types of it were one. With `from` on a field
  it is a name drawn from two types, and refuses, as a method does.
  No test pinned the earlier behaviour.
- **`String` has `toString`**, which `tests/interfaces.alg` asks of
  `"hello"`; it gives the text, as `shown` does.
- **Not built.** Conformance to a type that is no interface is by
  name, so `q instanceof P` is false where `Q` drew `P`. The
  present tree has one rule for both. It is asked on the pull
  request.
- **Cost.** A call of a function with types takes 165 steps where
  it took 250, and 40 specialized as before; narrowed by hand, 133
  for 184. A type of two entries is conformed to by name with no
  search for what else it holds.
