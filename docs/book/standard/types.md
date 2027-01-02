# The type system of the standard language

This chapter states the type system of the standard language as
it is built in the new tree, under `next/ext/standard/`. Each rule
is in the present tense and names the test that holds it. Unless a
file is named, a test is in `next/ext/standard/types.test.ts` and
is cited by its title.

The chapter `type-system.md` beside this one describes the present
tree, under `src/`, and goes with it.

What is ruled and not built is not stated here. Section 15 says
where it is listed.

## 1. The standard language

The standard language is a notation and a module. The notation is
one change to the grammar of Allegretto. The module is written in
Allegretto.

A form of the notation names one function of the module and hands
it the parts written. The notation decides nothing about types.
The header of `next/ext/standard/lib/standard.alg` lists each form
and the function it calls.

The module is seven modules, each as small as it can be with no
dependency that goes round:

| Module | Holds |
|---|---|
| `value` | the field a value carries |
| `members` | the collection of a type's members |
| `types` | the built-in types and their members |
| `methods` | a method of a type by its sign |
| `conformance` | whether a value or a type conforms to a type |
| `defined` | the types a program defines |
| `standard` | the functions the notation calls |

Held by: "the standard language is seven modules: what a value
carries, the members of a type, the types, a method by its sign,
conformance, a type a program defines, and the notation".

A text is read as the standard language because whoever begins
the reading says so. No text writes the change of notation. In the
usual configuration a text is also handed four things above its
first line: the capability to write output, the import of the
module, `print`, and each built-in type by its name. This is a
configuration and not a rule of the language. A text that binds a
name it was handed has its own.

Held by, in `next/ext/standard/configuration.test.ts`: "a program
that writes no line above its first prints"; "a text that binds a
name it is handed has its own"; "each type handed by name is
bound".

## 2. The type of a value

A value carries one field, `type`. The module `value` owns the
field. No primitive of the kernel hands it on: the function that
called the primitive writes the type of what it gives.

A value with no type was made by no function of the standard
language. Reading its type refuses. A function written with no
types carries nothing, and is of the type `Function` by its kind.

A literal has a type:

| Written | Type |
|---|---|
| `42` | `Int` |
| `1.5` | `Float` |
| `"a"` | `String` |
| `true`, `false` | `Bool` |
| `[1, 2]` | an array type (section 11) |
| `{x: 1}` | `Object` |
| `none` | `None`, whose one value it is |

A value keeps its own type. A parameter written `p: P` and handed
a value of a type `Q` that conforms to `P` binds a value of type
`Q`. Writing a type beside a name claims conformance and changes
nothing of the value.

Held by: "a value conforms to each type its type drew, by one rule
for concrete types, mixins and interfaces; and keeps its own
type".

## 3. Types as values

<a id="def-standard-type"></a>
A **type** is a structure whose first two entries are `name` and
`members`. It is a value like any other: it is bound, handed to a
function and compared.

- A type carries no field `type`. It is known by its shape, and
  its type is `Type`. The type of `Type` is `Type`.
- Two types are equal where they have one name. A type equals no
  value that is not a type.
- A type whose values are not structures says so in a third entry,
  `values`. `Int`, `Float`, `String` and `Bool` say `bits`.
- A type is named by the binding that holds its definition, where
  the value bound is `Type.define(…)`, `Interface.define(…)`,
  `Type.generic(…)` or `T.where(…)` written there. Where no
  binding holds the definition, it is named by its spec. A type
  keeps its name under a second binding.

The sorts of type a programmer speaks of are not kinds of type. An
interface, a mixin, an abstract type, a concrete type and a
constrained type differ only in the members they hold. No type is
closed: any type can be drawn.

Held by: "each type of the standard language is of the type
`Type`, and `Type` is of itself; a value that is no type is not";
"the type of `Type` is `Type` however often it is asked"; "two
types are equal where they are one type, and a type equals no
value that is not a type"; "`Type.define` gives a type named by
its binding; applied, it makes a value whose fields are read by
name"; "a type is named by its fields where no binding holds its
definition, and keeps its name under another binding; a type with
no field has one value".

## 4. Members

<a id="def-member"></a>
A **member** is a record that says its kind. A type holds its
members in one collection, which the module `members` holds and
reads. No other module reads its layout.

| Kind | Record | Meaning |
|---|---|---|
| field | `{kind, type, symbols}` | the value holds an entry of that type |
| declared | `{kind, type, symbols}` | a member asked for and not defined |
| method | `{kind, f, symbols, given}` | a function of the value and then its arguments |
| computed | `{kind, get}` | `get` is a function of the value, applied when the member is read |
| constraint | `{kind, f, symbols}` | a function that holds of every value of the type |
| private | `{kind, field, symbols}` | a private member: its name, and whether it is a field (section 5) |

`given` is false of the four methods written in for a record
(section 5). A type that draws this one does not receive them.

No member is written: the notation has no form that gives a value
with one field changed. So no computed member has a `set`.

<a id="def-member-symbol"></a>
A **member symbol** names a member. It is spelled from the name of
the type that introduced the member and the member's **base
name**, the name a program writes: `A::x`. No program writes the
spelling; `A.symbol("x")` gives the symbol. A type introduces a
member where its spec writes a base name that nothing it drew
holds. The symbol does not change when the member is drawn or
overridden. A computed member has no symbol.

**Reading a member.** `p.a` is one lookup by name, and the kind of
what is found decides what is given:

- a field gives the value's entry;
- a method is given bound to the value; applied, it takes the
  value first and then the arguments written;
- a computed member is worked out from the value, with no call.

An entry of an `Object` is read before a member of its type. A
structure with no type, such as a module, has its entry read. A
name that is no member refuses, and names the member and the type.
One name is one member: a field and a method under one name
refuse.

Held by: "a type holds one collection of members: a field's entry
is its type, and a name is one member"; "a computed member is
worked out from the value when it is read, with no call"; "a
method is given bound to the value: applied, it takes the value
first and then the arguments written"; "a computed member is read
by its name, and a field of an object before a member of its
type"; "a member of no kind refuses, and names the member and the
type"; "drawing refuses a field drawn as two types, and a name
that is a field and a method".

## 5. Defining a type

`Type.define(spec, ...bundles)` gives a type.

<a id="def-spec"></a>
The **spec** is the object written first. Each entry is a member
this type writes:

- an entry that is a type is a field of that type, in the order
  written;
- an entry that is a function is a method, with the value as its
  first parameter;
- an entry that is a signature asks for a method and defines none
  (section 7).

A spec that is no object refuses. So does an entry that is none of
the three.

<a id="def-bundle"></a>
A **bundle** is a type written after the spec. The type **draws**
it: the bundle's members are copied in, bundle by bundle in the
order written, and then the spec's own. So the fields of a type
drawn come before the spec's. Any number of types may be drawn. A
type stores nothing about what it drew. A bundle that is no type
refuses.

A field, a declared member, a constraint and a method whose
`given` is true are drawn. A computed member and the four methods
written in are not.

**The four methods written in.** A type with fields is a record.
Four methods are written in for it:

| Method | Gives |
|---|---|
| `new` | a value, from one argument for each field |
| `invert` | the arguments that make a value, as an array |
| `eq` | true where the other value is of the same type and each field is equal |
| `shown` | the text `Point(3, 4)` |

An `eq` or a `shown` the spec writes stands in place of the one
written in.

**Making a value.** A type applied is its method `new`, handed the
type and the arguments. `Point(3, 4)` makes a value. `new` refuses
a wrong number of arguments and names the type, and claims that
each argument conforms to the type of its field.

**A type of bits drawn.** A type that draws a type whose values
are not structures, with no field of its own, is a type of that
kind still. It holds what it drew and the spec's methods. Its
`new` takes a value its base makes and writes this type on it. A
type with fields that draws such a type refuses, whether the spec
or another type drawn has the fields: "Type.define draws Int,
whose values are no structures, into a type with fields".

**Private members.** An entry of the spec written `private(e)` is
a private member: a field where `e` is a type, a method where it
is a function.

```
Vault = Type.define({owner: String, secret: private(Int),
                     reveal: (self) => self.secret})
v = Vault("alice", 42)
v.reveal()        // 42
v.secret          // refused: secret is private to Vault
```

- The type's own text reads it: the text between the brackets of
  the spec. There `p.secret` reads the field, `p.bump()` calls a
  private method, and a sign whose method is private is applied.
- Every other text is refused, and the refusal names the member
  and the type. That holds for a read, a call, a sign, and a
  pattern that asks the member by name; the last is refused in the
  type's own text too.
- `new` takes the private fields among the others, in the order
  written. `invert` gives the fields that are not private, so a
  pattern by place passes the private ones over.
- `shown` writes `…` for them: `Vault(alice, …)`. `eq` compares
  them.
- A private member is no member to conformance. A type that draws
  the type does not receive it, and may not write a member of its
  name. A private member takes a name that nothing drawn has. One
  in the spec of an interface asks nothing.

How it is held. Each type with private members has a key of its
own: the module of the text declares one key for each line that
defines such a type. A value's private fields are one entry of the
value under that key, and what each private member is, one entry
of the type under it. An entry under a key is not counted, has no
place and is not handed to a primitive function. The type's
collection of members holds the name alone, so that a refusal can
say it.

The key is what reads. The type's own text holds its type's key
and no other, so it does not read the private members of another
type of the module, though both write the same name. Two types of
one name defined by two lines have two keys: the text of one reads
a value of the other and finds no entry under its key.

`private(e)` is read only as an entry of the spec, written out, of
a type that a line defines: `N = Type.define({…})`. Anywhere else
`private` is a name bound nowhere. A type that draws a type whose
values are not structures takes no private member.

Held by, in `next/ext/standard/private.test.ts`: "a private field
is read by a method of the type's own spec, and a read of it
written anywhere else refuses and names the type"; "a private
method is called by the type's own text and refused anywhere
else"; "a sign whose method is private is applied by the type's
own text and refused anywhere else"; "a value is made with its
private fields among the others in the order written, and each is
claimed of its type"; "what a value shows passes its private
fields over and marks that it does; two values are equal where the
private fields are equal too"; "a pattern takes a value apart by
its fields that are not private; a pattern that asks a private
member by name refuses, in the type's own text too"; "a private
member is no member to conformance: a loose type that asks its
name is not met, and one in the spec of an interface asks
nothing"; "a type that draws a type does not receive its private
members, and may not write a member under the name of one"; "a
constrained type of a type with private members makes its values
as that type does"; "a type with private members may be defined by
a line of a block inside a function"; "each type with private
members has a key of its own: the text of one type does not read
the private members of another, of another name or of the same";
"private is refused where it
is not an entry of the spec a line defines a type with, and where
it takes no type and no function".

A definition is worked out when the type is first read. A type
that no line reads refuses nothing.

Held by: "`Type.define` gives a type named by its binding;
applied, it makes a value whose fields are read by name"; "a value
of a defined type is refused where the arguments are not the
fields: their number, their types, a field that is not there";
"`Type.define` refuses a spec that is no object, an entry that is
no type and no function, and a bundle that is no type"; "two
values of a defined type are equal where each field is; a pattern
takes one apart by place and by name"; "a type that draws a type
holds its fields before its own and its methods; the methods
written in for a record are not drawn"; "a type with fields that
draws a type whose values are no structures refuses, whether the
spec or a type drawn has the fields"; "tests/mixins.alg, as it is
written, prints what it pins: methods of a spec, a type drawn, a
bundle of methods alone".

## 6. Overriding and combining

**Overriding.** A spec that writes the base name of a member drawn
overrides it. The new member takes the drawn member's place under
the same symbols. Nothing of the drawn function remains.

- A method's signature conforms to the signature of the method
  overridden, the first parameter apart (section 7). A drawn
  method written with no types is overridden by any function.
- A field written again is of a type that conforms to the type of
  the field drawn.
- A method does not override a field, nor a field a method.

**Drawn twice.** A member drawn twice under one symbol is one
member, and the one drawn last stands. A member asked for does not
take the place of one defined.

**Held apart.** Two members drawn under one base name and
different symbols are both held. `C(1, 2, 3)` makes a value with
both. `c.x` refuses: "x names more than one member of C".
`c[A.symbol("x")]` reads one.

**Combined.** A spec that writes a base name that several drawn
members have combines them: one member under the symbols of each,
where the spec's entry conforms to each. A field and a method do
not combine.

Held by: "an override conforms to the signature of the method it
overrides, the first parameter apart; a field written again
conforms to the field's type"; "a member drawn twice under one
symbol is one member, and the one drawn last stands"; "two members
of one base name drawn from two types are held apart, and read by
the symbol `A.symbol` gives"; "the spec combines the members of a
base name it writes: one member, under the symbols of each, that
conforms to each"; "drawing refuses a field drawn as two types,
and a name that is a field and a method".

## 7. Signatures and interfaces

<a id="def-signature"></a>
A **signature** is the types of a function's parameters and the
type it returns. A function written with types carries both on its
type, and that is its signature. A function written with no types
has none: it conforms to `Function` and to no signature.

`Function.of([Int, Int], Bool)` gives a signature with no body. It
is a type, and its name spells it.

A signature `Over` conforms to a signature `Base` where all of
these hold:

- they have the same number of parameters, and both have a rest
  parameter or neither has;
- each parameter type of `Base` conforms to the parameter type of
  `Over` in its place;
- the type `Over` returns conforms to the type `Base` returns.

A place with no type conforms only to a place with no type, and
every type conforms to it.

**Interfaces.** `Interface.define(spec, ...interfaces)` gives a
type whose members are all asked for and none defined. Each entry
of the spec is a name and what is asked:

- a type asks for a field of that type;
- a function asks for a method of its signature, and its body is
  not read;
- `Function` asks for any function.

An interface draws interfaces only. A type that draws an interface
defines each member it asks for, of the type asked. An interface
is known by its members: each is declared.

**Abstract types.** A type that holds a member asked for and not
defined is abstract. It is written by a signature in the spec of
`Type.define`, or by drawing an interface and not defining a
member. It is a type and makes no value: its `new` refuses, as
"Shape holds area asked for and not defined". A type that draws it
and defines the member makes values.

A signature in a spec asks for a method. So a field cannot be
typed by a signature there; it can be typed `Function`.

Held by: "`Function.of` writes a signature with no body, and a
function conforms to it by its own signature"; "an interface asks
for a signature, by `Function.of` or by a function whose body is
not read; a type defines it and a loose interface compares it"; "a
type that draws an interface defines each member it asks for, of
the type asked; an interface's spec holds types and functions and
it draws interfaces only"; "a type that holds a member asked for
and not defined is abstract: it is a type, it makes no value, and
a type that draws it and defines the member does".

## 8. Constrained types

<a id="def-constrained-type"></a>
`T.where(f)` gives a **constrained type**. It holds each member
`T` holds and one constraint more: the function `f`, which holds
of every value of the type. The constraint is a member of its own
kind, under a symbol the new type introduces, and is drawn like
any member. The values of the type are of the kind `T`'s values
are. A binding names the type.

`PositiveInt = Int.where(n => n > 0)`; then `PositiveInt(7)` makes
a value of type `PositiveInt`. The value is made as the base makes
one, and the constraint is claimed of it. A type with no `new`, as
`Int`, takes one value that conforms to it. A value the constraint
does not hold of refuses: "a claim that is not true".

A type that draws a constrained type of bits, with no field in its
spec, is a type of bits. It adds the spec's methods and may
override the base's. A function that takes an `Int` and is handed
such a value answers by the value's own methods.

Held by: "a constrained type holds its base's members and a
constraint: a value of the base conforms where the constraint
holds of it"; "a constrained type makes a value of its own type,
which conforms to its base; a constraint it holds is known, and
another is asked of the value"; "a type that draws a constrained
type of bits, with no field, adds methods and may override the
base's; its values are bits still".

## 9. Conformance

<a id="def-conformance"></a>
One rule says whether a value **conforms** to a type, for every
sort of type. A value `v` of type `T` conforms to a type `U` where
`T` and `U` have one name, or where all three of these hold:

1. `v` is of the kind of value `U` types: a structure, or bits
   where `U` says so.
2. `U` holds at least one member that can be drawn, and `T` holds
   a member under each symbol of each field, method and declared
   member of `U`. The member's type, or its signature, conforms to
   the one `U` holds.
3. Each constraint of `U` holds of `v`. Where `T` holds the
   constraint under its symbol, it is known to hold. Otherwise `v`
   is handed to the constraint.

Four things ask this rule: the sign `instanceof`; a parameter
written `x: U`; a field of type `U` when a value is made; and a
pattern that names a type (section 14).

What follows from the rule:

- Conformance goes one way: a value of a type conforms to each
  type its type drew, and not the reverse.
- It passes along what was drawn. A type that draws a type that
  drew a third conforms to the third.
- The same names written without drawing do not conform. The
  symbols differ.
- A type with nothing that can be drawn is conformed to by name
  alone.
- A type with fields does not conform to a type of bits.

**Type to type.** A type `T` conforms to a type `U` where their
kinds of value agree, clause 2 holds, and `T` holds each
constraint of `U` under its symbol. No constraint is run. The sign
`subtypeof` asks this.

**A loose interface.** `~T` asks for each base name of `T` and its
type, and reads no symbol. So a value conforms to `~T` without its
type having drawn `T`. A computed member's name is enough. A
method's signature is compared.

**`Any`** asks for no member. Every value that has a type conforms
to it, and every type. `Any` conforms to no type but itself.

<a id="def-exact-type"></a>
<a id="def-conforming-type"></a>
**Exact type and conforming type.** These two terms belong to what
is known of a value before a program runs. A value's **exact
type** is known where it is known that its type is `T` itself. A
value's **conforming type** is known where it is known only that
its type conforms to `T`. A type may override a method of a type
it draws, so the body of a method of `T` answers for a value only
where the value's exact type is `T`. What the specializer does
with each is in the chapter on the specializer.

Held by: "a value conforms to each type its type drew, by one rule
for concrete types, mixins and interfaces; and keeps its own
type"; "a value conforms to an interface where its type drew it
and defined its members; the same names written without drawing do
not conform"; "a loose interface asks for the names and their
types and not for the drawing"; "where an interface asks for a
member of an interface, the member's type conforms as that one is
written: drawn, or loose"; "a type with fields does not conform to
`Int`: its values are structures"; "every value conforms to Any,
and every type; Any conforms to no other type"; "an array of a
type conforms to an array of a type that one conforms to, by its
type and with no element asked; subtypeof asks whether a type
conforms".

## 10. Annotations

A type written beside a name is a claim.

- `x: T = v` binds `v` where the claim holds that `v` conforms to
  `T`.
- A function written with types claims that each argument conforms
  to its parameter's type when it is entered, and that what it
  gives conforms to its return type when it is left. The claims
  are in its body. A parameter with no type is not claimed.
- A claim that is refuted halts the program: "a claim that is not
  true".

**Defaults.** The last parameters of a function may each have a
default. A default is an expression of the parameters before it,
those filled in among them. It is given where the argument is not
written. An argument with no default that is not written refuses.
A parameter with no default does not follow one that has one.

**The rest parameter.** The last parameter may be written after
three dots: `(x, ...rest) => e`. It takes the arguments left, as
an array. No parameter beside it has a default.

**A field read by name.** `F of v` reads the field `F` of the
value `v`: `type of v` gives its type.

Held by: "a parameter's default is given where the argument is not
written, and is an expression of the parameters before it, those
filled in among them"; "an argument with no default that is not
written is refused, and so is a default of the wrong type, and a
parameter with no default after one that has one"; "a function
with defaults handed to `map`, `filter` or `reduce` is applied
with them, and so is a bound method"; "a last parameter written
after three dots takes the arguments left, as an array; it is the
last and no parameter beside it has a default". In
`next/ext/standard/specialized.test.ts`: "a function with types,
specialized, answers as it did and refuses what it refused".

## 11. Generic types

<a id="def-generic-type"></a>
A **generic type** is a function that gives a type for a type. It
gives the same type each time it is handed the same one. `Box[Int]`
applies the generic type `Box` to `Int`, and the type given is
named `Box[Int]`.

`Type.generic(T => spec)` gives a generic type, and its binding
names it. The function gives a spec, or a type. A generic type
alone makes no value. The member symbols of each type it gives are
spelled from the generic type's name, as `Box::item`. So every
type it gives holds one set of symbols, and conformance needs no
rule of its own: `Box[A]` conforms to `Box[B]` where its members
conform.

A type that is not generic refuses to be applied: "Int is no
generic type". A generic type takes one type.

**Arrays.** `Array` is a type and is generic.

- `Array[Int]` holds the members of `Array`, under `Array`'s
  symbols, and one constraint: each element conforms to `Int`.
- `Array[Any]` is `Array`. `Array[3]` refuses.
- An array conforms to `Array[Int]` where each element conforms to
  `Int`. A parameter of that type claims it.
- An array type conforms to another where the type it is applied
  to conforms to the other's. No element is asked. So an
  `Array[PositiveInt]` is an `Array[Int]`.
- An array written out is typed by its items: `Array[T]` where
  each item is of the one type `T` by name, and `Array` where the
  items are of several types, where there are none, or where an
  item has no type. An array that a method gives is an `Array`.

Held by: "Type.generic gives a generic type, which the binding
names: applied to a type it gives a type named by both, and the
same type each time"; "the types a generic type gives hold one set
of member symbols: one conforms to another where its members do,
and a generic type may give a type of bits"; "Array is one value:
what an array's members give, what Array[Any] gives and the type
of a list written out are the same type"; "Array applied to a type
is a type named by it: an array conforms where each element
conforms, and a parameter of that type claims it"; "an array of a
type conforms to an array of a type that one conforms to, by its
type and with no element asked; subtypeof asks whether a type
conforms"; "an array written out is typed by its items where they
are of one type, and is an array still: its place, its methods and
its members are read".

## 12. Built-in types

Twelve names are handed to a text: `Int`, `Float`, `String`,
`Bool`, `Array`, `Object`, `Function`, `None`, `Error`, `Type`,
`Interface` and `Any`.

| Type | Members |
|---|---|
| `Int` | `add` `sub` `mul` `div` `mod` `lt` `le` `gt` `ge` `eq` `neg` `shown` `toString` |
| `Float` | `add` `sub` `mul` `div` `lt` `le` `gt` `ge` `eq` `neg` `shown` `toString` |
| `String` | `add` `concat` `eq` `slice` `indexOf` `includes` `startsWith` `endsWith` `trim` `replace` `toUpperCase` `toLowerCase` `charAt` `repeat` `split` `toCharCodes` `shown` `toString`, and `length`, computed |
| `Bool` | `eq` `not` `shown` `toString` |
| `Array` | `slice` `concat` `map` `filter` `reduce`, and `length`, computed |
| `Object` | `keys` |
| `None` | `eq` `shown` |
| `Type` | `eq` `shown` `symbol` `where` |
| `Error` | none |
| `Any` | none |

`Type` also holds `define` and `generic`, and `Interface` holds
`define`, as entries of the type and not as members. `Function`
holds `of` so.

What a value shows is what the method `shown` of its type gives.
`print` writes it.

`error e` gives a value of the type `Error` that carries a field
`error`.

**The unit of a text.** Five matters of `String` were ruled on
2026-12-18 to stand as built.

1. A text is bytes. A length, a place and a count are in bytes,
   and the case of a text moves the 26 letters of ASCII only.
2. `toString` of `Int`, `Float` and `Bool` is `shown`.
3. `split` and `replace` refuse an empty text to find.
4. `indexOf("")` is 0.
5. Which bytes `trim` takes as blank.

Held by: "the claims about the types hold, on the modules as
shipped built"; "Array.length is read with no call, and
Object.keys is called: an Int, and the names in the order
written"; "the members of String are read and called as written,
in the standard language: the methods called"; "toString of Int,
Float and Bool gives the text each shows"; "a text method refuses
an argument of another type, a negative place or count, and a cut
at the empty text"; "a text has a length, read with no call and
counted in bytes"; "`slice` gives the items from a place up to
another, and a place past the end is the end"; "`concat` gives the
items of one array and then those of another, and refuses what is
no array"; "`map` gives what a function gives of each item, and
`filter` the items a function holds of, in their order: a function
written there, one under a name, and one with types"; "`reduce`
hands a function what it gave before and the next item, from the
first value on and in the items' order"; "`slice` of an array and
of a text without an end runs to the end, and `replace` without a
count replaces every place and with one the first places only".

## 13. Operators and method lookup

One function is behind every application and every sign. What is
applied decides what is done:

- a symbol is the method of that name of the first argument's
  type;
- a type is its method `new`;
- a bound method takes its value first;
- a function is applied.

A sign is a method of its first operand's type: `a + b` is the
method `add` of the type of `a`. A type with no such method
refuses. Nothing falls back to a primitive.

A conversion is the left operand's method's to make. `Int` and
`Float` make none: `1 + 1.5` refuses with "no + of Int and Float".

A sign of a built-in type takes a second operand that conforms to
the type. So a value of a type that draws `Int` is the second
operand of a sign of `Int`, as it is the argument of a parameter
typed `Int`: with `Loud` drawing `Int`, `1 + Loud(4)` is `5`.

`==` asks the method `eq`. Between values of two types it is
false. `!=` is `not` of what `eq` gives.

`+` and `++` on texts are two methods, `add` and `concat`.

`&&` and `and` give one function, and `||` and `or` another. The
second operand is evaluated only where it is needed. `and` and
`or` are looser than every sign, and `or` is looser than `and`.

Held by: "the sign + on two texts is String.add: it joins them,
and refuses a second operand that is not a text"; "in the standard
language a method is read by its name and called: `x.shown()`, and
the bound method kept and called later"; "`and` and `or` give what
`&&` and `||` give: they are looser than every sign, `or` is
looser than `and`, and the second operand is evaluated only where
it is needed". The refusal of `Int` and `Float`, and the second
operand, are held by "a sign of a built-in type takes a second
operand that conforms to the type: a value of a type that draws
it, and not one of another type of bits".

## 14. Notation

**`when`.** `when v` and its clauses give what the first clause
that fits gives. A clause is a pattern, the names it binds, and a
function of those names. With an `else`, what stands there is
given where no clause fits, and is not evaluated otherwise. With
none, a value no clause fits refuses, and the value is named.

**Patterns.**

| Pattern | Fits where |
|---|---|
| a literal | the value equals it |
| `_` | always |
| a name nothing binds | always; the name is bound to the value |
| a name something binds | the value equals what it is bound to |
| `(f(x))` | the value equals what the call gives |
| `{x, y: P}` | the value has each name, and each entry fits |
| `T{x, y: P}` | the value conforms to `T`, and has each name fitting |
| `T{}` | the value conforms to `T` |
| `T(P, Q)` | the value conforms to `T`, and each argument that `T`'s `invert` gives fits the pattern in its place |
| `is T` | the value is the type `T` |
| a pattern, `and`, a condition | the pattern fits and the condition holds of what was bound |

A name written twice in a pattern binds once, and its two values
must be equal by their type's `eq`. By place, a type with no
`invert` refuses whatever the value, and so does a pattern that
writes more places or fewer than `invert` gives. `Object` has no
`invert`. A function that carries a field `invert` is a pattern by
place of every value: it gives the arguments, or `none`.

**Reserved words.** Each language reserves only the words its
forms need. Allegretto reserves `if`, `else`, `import`, `export`,
`true`, `false` and `use`. The standard notation adds `none`,
`when`, `is`, `of`, `and`, `or`, `error`, `instanceof` and
`subtypeof`. A reserved word may name a member after a dot, as in
`Function.of`. A text may bind any name that is not reserved, and
the nearest binding is the one read.

A form behaves as a function does. A name the form supplies is
resolved where the form is defined, and an argument is resolved
where it stands.

Held by: "a clause whose pattern fits gives what its function
gives of the names bound, and where none fits what stands last is
given, not evaluated otherwise"; "an object fits a shape where it
has each name and each entry fits; a name written twice binds once
and must agree"; "a guarded pattern fits where its pattern fits
and its condition holds of what was bound"; "a value no clause
fits, with nothing to give, is refused, and the value is named";
"`when` on one line: a literal is compared, `_` fits anything, a
name not bound is bound and one that is bound is compared";
"`when` with a clause to a line: the first that fits is taken, a
`when` inside ends with its own lines, and a condition after `and`
is asked"; "`when` with a shape: a name alone is the entry of that
name, a name with a pattern is matched further, and the names
bound are the pattern's only"; "`when` with a shape: a name alone
binds the entry whatever binds the name around it, and a name with
a pattern still compares"; "a function type in an annotation: `(A, B) => R` is
`Function.of([A, B], R)`, the arrow takes all to its right, and a
type may be applied to one"; "a function type in an annotation is
a claim: a function of another signature is refused"; "an array of
functions written with types has a type: the functions' own, read
as a type by its shape"; "a binding with a type is started at its line:
a type that does not hold refutes the text though nothing reads
the name"; "a binding with a type is a binding of its block: one
written below may be used by a binding above, and a statement
above that needs it is refused"; "a binding of a function's body that
nothing in the body reads is refused; one with a type, and the
names a pattern binds, are not"; "two arrays are equal where they have as
many items and each equals the one in its place; an array equals
nothing else"; "two objects are equal where they have the same
names and each entry equals the entry of its name, in whatever
order"; "an Int and a Float are equal where the Int, as
the nearest float, equals the Float, whichever is written first;
no other two types coerce"; "arrays of two types are not equal,
whatever their items: `Array[Int]` and `Array[Float]` have no
coercion"; "an item whose type has no `eq` refuses the comparison of
what holds it"; "an object shows its entries in the order written,
and an error shows what was raised with it"; "`when` reads the names around it
in its clauses and in what a pattern compares with, and refuses
where no line fits"; "by name, a value fits where it is of the
type and has each entry named; with no name the type alone is
asked"; "by place, a value fits where it is of the type and each
argument its type's `invert` gives fits the pattern in that
place"; "by place, a type with no `invert` is refused whatever the
value"; "by place, a pattern that writes more places or fewer than
`invert` gives arguments is refused"; "`T{x, y: P}` reads by name:
the type is asked, the names bound are the pattern's, and a call
in brackets is still compared"; "`T(a, b)` reads by place, and so
is refused of an object, which has no `invert`"; "by place, a
function that carries `invert` is asked of every value: it gives
the arguments that make the value, or `none` where there are
none"; "`is T` compares with the type and `is T{}` asks the type
of the value, in one `when`".

## 15. Ruled and not built

What is ruled of the type system and not built is listed in one
item of `docs/backlog.md`: B-229 (the type system: what is ruled and not built).
