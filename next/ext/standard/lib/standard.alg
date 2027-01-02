// The standard language's notation, and the thinnest functions its
// forms can call.
//
// What each form calls is the seam.
//
//
// `language` is the notation. It changes what the forms of Allegretto's
// grammar give, and adds the forms below "The forms that add a rule".
// By the seam's rule a form names one
// function of this module and hands it the parts, and decides nothing
// about types.
//
//   42, 1.5, "a", true     literal(`int, 42), and so for `float, `text
//                          and `truth
//   [a, b]                 array([a, b])
//   {x: a}                 object({x: a})
//   a + b, each sign       applied(`add, [a, b]): the sign's name
//   a != b                 applied(`not, [applied(`eq, [a, b])])
//   -a, !a                 applied(`neg, [a]), applied(`not, [a])
//   a && b, a || b         both(a, b), either(a, b)
//   p.a                    member(p, `a)
//   p[i]                   at(p, i)
//   f(a, b)                applied(f, [a, b])
//   a |> f                 applied(f, [a])
//
// A function with no annotation is left as it is written, and so is a
// symbol. A minus before a number written out is part of the number.
//
// The forms that add a rule to the grammar:
//
//   x: T = v               x <- conforming(v, T): started at its line
//   (x: T, y): R => e      function_of([T, []], R, (x, y) =>
//                            returning(R, then(claim(conforms(x, T)), e)))
//                          and so a line `f(x: T): R => e`. A part not
//                          written is []: a parameter with no type is
//                          not claimed, and with no R nothing is
//                          returned through `returning`. One type at
//                          least is written, or it is Allegretto's
//                          function. `then` and `claim` are this
//                          module's `in_turn` and `claim_that`, the
//                          kernel's, whatever the text binds.
//   (x, ...rest) => e      function_rest([[], []], [], [[], []], (x, rest) => e): the last parameter takes
//                          the arguments left, as an array
//   T(a, b), T a type      applied(T, [a, b]): the type's method `new`, handed T and then the arguments
//   N = Type.define(s)     the binding gives type_named(`N, …): the type is named N
//   (x, y = d): R => e     function_with([[], []], R, [[], x => d], (x, y) => ...): a parameter with a
//                          default. A default is an expression of the parameters before
//                          it. Only the last parameters may have one. A function with a default is not
//                          Allegretto's, with or without a type.
//   v instanceof T         conforms(v, T), as tight as `<`
//   A subtypeof B          subtype(A, B), the same
//   ~T                     loose(T), a sign before an operand
//   F of v                 field(`F, v): F a name, or `error`; as tight
//                          as a sign before an operand
//   error e                raised(e), the same
//   "a {e} b"              joined([literal(`text, "a "), shown(e),
//                          literal(`text, " b")]): a text with a part in
//                          braces at least. A stroke before a brace
//                          makes it a byte of the text.
//   none                   the module's `none`. The word is the standard
//                          language's: this notation reserves it, and
//                          Allegretto does not
//
// Matching:
//
//   when v is P then e else f     matched(v, [clause(P', names, (names) => e)], f)
//   when v is P then e is Q then g, with or without an `else`; or
//   when v                        the same with a clause for each `is`,
//     is P then e                 in their order; with no `else` it is
//     is Q then g                 matched_only(v, [...]), which refuses
//                                 where no clause fits
//   is P and c then e             the clause's pattern is
//                                 guarded(P', names, (names) => c)
//
// A pattern that names a type or a function: `T{x, y: Q}`, in braces, is by name and
// gives of_type(T, {x: bound(`x), y: Q'}); `f(P, Q)`, in brackets, is by place and gives
// made_by(f, [P', Q']), where f is a type or a function that carries `invert`.
// Which it is follows from what is written, never from what a name is bound to. So a call is no longer
// a pattern that is compared: written in brackets of its own, `(f(x))`, it is.
//
// A pattern P gives P': `_` gives `any`; a shape `{x, y: Q}` gives
// shaped({x: bound(`x), y: Q'}); an expression that is one name gives
// bound(`n) where nothing binds the name and exactly(n) where something
// does; any other expression gives exactly(e). `names` are the names the
// clause's pattern binds, and the clause's function takes them as its
// parameters, so no name is invented for what was bound. The clauses
// written a line each are a block: a `when` inside one ends with its
// own lines. Such a block cannot stand inside brackets, where a line
// has no end.
//
// Conditions:
//
//   a and b, a or b               both(a, b), either(a, b): words, looser
//                                 than every sign, `or` looser than `and`
//
// The functions below the notation are NOT the types extension. They
// are the least that lets a program of each form run: four types of
// values written out, with the methods of their signs. What a type is,
// `Type.define`, methods bound to a value, interfaces and conformance
// are the types extension's, which replaces these bodies and keeps
// their names.
import allegretto
import change
import class
import conformance
import defined
import grammar
import levels
import members
import methods
import names
import rules
import types
import value

// ---- What a value carries, and the types ----

// What a value carries is next/ext/standard/lib/value.alg; the types of values written out, their methods and
// their computed members are next/ext/standard/lib/types.alg; a method by its sign is methods.alg, conformance
// is conformance.alg and a type a program defines is defined.alg, beside them. The module gives each under its own name.
typed = value.typed
export type_of = types.type_of
has_type = types.has_type
truth = types.truth
export Int = types.Int
export Float = types.Float
export String = types.String
export Bool = types.Bool
// `Array[Int]` reads as `at(Array, Int)`. `Array` is the one value the members of an array type their answers
// with (`types.Array`), so the type of `[]` and the type of `[].concat(xs)` are one and the same: `at` knows it
// (`at_in`), and it holds no entry `at` of its own.
export Array = types.Array
export Any = types.Any
export Object = types.Object
export Function = put(types.Function, `of, defined.signature_of)
export signature_of = defined.signature_of
export None = types.None
export Error = types.Error
// `T.where(f)` is a method of every type: next/ext/standard/lib/defined.alg, which the module of the types cannot import.
export Type = put(put(put(types.Type, `members, members.put_named(types.Type.members, `where, types.method_of("Type", `where, defined.constrained))), `define, define), `generic, defined.generic)
export Interface = {name: "Interface", members: {}, define: interface_define}
// What `none` gives: the one value of the type `None`.
export none = typed([], None)

// ---- What the forms call ----

export literal(what, value) =>
  if what == `int then typed(value, Int)
  else if what == `float then typed(value, Float)
  else if what == `text then typed(value, String)
  else typed(value, Bool)
// An array written out is typed by its items:
// `Array[Int]` where each item's type is `Int`, and `Array` where the items are of several types or there
// is none. An item that carries no type, as a capability, is of no type here.
export array(items) => typed(items, if count(items) == 0 then Array else of_items(items, item_type(items[0], carried(items[0], `type, [])), 1))
of_items(items, t, i) =>
  if count(t) == 0 then Array
  else if i == count(items) then defined.applied_array(Array, t)
  else if same_name(item_type(items[i], carried(items[i], `type, [])), t) then of_items(items, t, i + 1)
  else Array
item_type(v, t) => if count(t) > 0 then t else if kind(v) == `function then Function else if kind(v) == `structure && is_type(v) then Type else []
same_name(a, t) => count(a) > 0 && a.name == t.name
export object(entries) => typed(entries, Object)

// One function behind every application and every sign. What is applied is a function, or a symbol: the
// method of that name on the first argument's type. A type with no such method refuses. A type applied is its
// method `new`, handed the type and then the arguments: `Point(3, 4)` makes a value of `Point`.
export applied(f, args) =>
  if kind(f) == `symbol then called(method(type_of(args[0]), f), args)
  else if kind(f) == `function then called(f, args)
  else if kind(f) == `structure && has_key(f, `bound, 0) then called(f.bound, with_self(f.self, args, 0, [f.self]))
  else if kind(f) == `structure && has_key(f, `members, 0) then called(method(f, `new), with_self(f, args, 0, [f]))
  else refuse("what is applied is no function")
called = types.called
// The arguments of a bound method: the value it is bound to, and then those written.
with_self(self, args, i, out) => if i == count(args) then out else with_self(self, args, i + 1, put(out, [], args[i]))
method = methods.method

// The second operand is an argument, and an argument is evaluated only where it is needed.
export both(a, b) => if a then b else a
export either(a, b) => if a then a else b

// A member of a value, by its name. A type holds one collection of members, and the entry under the name says
// what it is: a method, given bound to the value; a computed member, worked out from the value when it is
// read; or a field, which is an entry of the value. An entry of an object is read before its type is asked. A structure with no type is a module or a capability, and its entry is read.
export member(p, name) =>
  if is_plain(p) then (if is_type(p) && !has_key(p, name, 0) then member_of(p, Type, name) else get(p, name))
  else if has_type(p, Object) && has_key(p, name, 0) then get(p, name)
  else member_of(p, type_of(p), name)
member_of(p, t, name) => member_from(p, t, name, members.named(t.members, name, 0))
member_from(p, t, name, e) =>
  if count(e) == 0 then refuse(if members.shared(t.members, name, 0) then spelling(name) ++ " names more than one member of " ++ t.name else "no member " ++ spelling(name) ++ " on " ++ t.name)
  else if e.kind == `method then typed({bound: e.f, self: p}, Function)
  else if e.kind == `computed then apply(e.get, [p])
  else if e.kind == `private then refuse(spelling(name) ++ " is private to " ++ members.introducer(e.symbols[0]))
  else get(p, name)

// ---- Private members ----
// `secret: private(Int)` in the spec of a type a line defines: the member is private. A value's private
// fields are one entry of the value, keyed by the type's key, which is one of the keys of the module that
// defines the type, and the type's private members are one entry of the type under the same key. So only
// code that holds that key reads them, and the text of another type of the module holds another;
// a place, a count and a primitive function pass the entry over. The text between the brackets of the spec
// holds the key: there `p.secret` is own_member(key, T, p, `secret) and a sign whose method is private is
// own_applied(key, T, sign, args). Every other text reads `p.secret` as member(p, `secret), which refuses.
//
// What `private(e)` gives the spec: the type or the function written, and the key.
export private_member(k, e) => {private: e, key: k}
// A member read by the type's own text. A value of another type, or a name that is no private member of
// this type, is read as any text reads it.
export own_member(k, t, p, name) =>
  if is_plain(p) || !holds_private(type_of(p), t, name) then member(p, name)
  else own_from(k, p, name, get(get(t, k), name))
own_from(k, p, name, e) => if e.kind == `method then typed({bound: e.f, self: p}, Function) else get(get(p, k), name)
// A sign applied by the type's own text: the private method of that name, where the first operand's type holds it.
export own_applied(k, t, f, args) =>
  if kind(f) == `symbol && count(args) > 0 && holds_private(type_of(args[0]), t, f) then called(get(get(t, k), f).f, args)
  else applied(f, args)
// Whether a type holds, under a name, the private member the type `t` introduced: one symbol names both.
// The symbol says which of the two reads is meant and grants nothing: the key is what reads. A type of the
// same name defined by another line has another key, and the read of its value finds no entry under this one.
holds_private(have, t, name) => same_private(members.named(have.members, name, 0), members.named(t.members, name, 0))
same_private(e, own) => count(e) > 0 && count(own) > 0 && e.kind == `private && own.kind == `private && e.symbols[0] == own.symbols[0]
// The type is asked first: where it is known and the kind is not, the test is decided without the kind.
is_plain(p) => count(carried(p, `type, [])) == 0 && kind(p) == `structure
// A type is known by its shape: a structure with no type whose first entries are its name and its members.
is_type = types.is_type
// A member of a value by its symbol, which `A.symbol("x")` gives: the way to one of two members held apart.
by_symbol(p, t, s) => symbol_from(p, t, members.under(t.members, s, 0))
symbol_from(p, t, i) =>
  if i < 0 then refuse("no member under that symbol on " ++ t.name)
  else if members.nth(t.members, i).kind == `method then typed({bound: members.nth(t.members, i).f, self: p}, Function)
  else get(p, members.entry(t.members, i))
// An entry of an array by its place, or of an object by its name: the name is a text, or the symbol `keys` gives.
// A type that says `at` is applied to what stands in the brackets: `Array[Int]`.
export at(p, i) => at_in(p, i, carried(p, `type, []))
at_in(p, i, t) =>
  if count(t) > 0 then at_of(p, i, t)
  else if kind(p) == `structure && is_type(p) && kind(i) != `symbol then (if count(p) == 2 && p.name == "Array" then defined.applied_array(p, i) else if count(p) > 2 && has_key(p, `at, 0) then apply(p.at, [p, i]) else refuse(p.name ++ " is no generic type"))
  else at_of(p, i, type_of(p))
at_of(p, i, t) =>
  if types.is_array(t) then get(p, i)
  else if t.name == "Object" && kind(i) == `symbol then named(p, i)
  else if t.name == "Object" && has_type(i, String) then named(p, symbol(i))
  else if kind(i) == `symbol then by_symbol(p, t, i)
  else refuse("no entry by place on " ++ t.name)
named(p, name) => if has_key(p, name, 0) then get(p, name) else refuse("no entry " ++ spelling(name) ++ " on Object")

// ---- A type a program defines ----

// `Type.define` and `Interface.define` are next/ext/standard/lib/defined.alg.
define = defined.define
interface_define = defined.interface_define
export type_named = defined.type_named
export where_named(name, t) => if kind(t) == `structure && is_plain(t) && is_type(t) then type_named(name, t) else t

// ---- What the forms that add a rule call ----

// Whether a value is of a type: next/ext/standard/lib/conformance.alg.
export conforms = conformance.conforms
fits = conformance.fits
// The kernel's `then` and `claim`, as this module has them. A form's meaning names them through the module,
// as it names every function it supplies: a supplied name is resolved where the form is defined, so a text
// that binds `then` or `claim` changes nothing of a function with types.
export in_turn = then
export claim_that = claim
// The value, where the claim that it conforms holds.
export conforming(v, t) => then(claim(conforms(v, t)), v)
// What a function with types gives where the claim on it holds; and the function, carrying what was written of its types.
export returning(t, v) => then(claim(conforms(v, t)), v)
export function_of(params, returns, f) => typed(f, {name: "Function", params: params, returns: returns, members: {}})
// The same with a default for each parameter that has one, and nothing for each that has none. Only the last
// parameters may have one.
export function_with(params, returns, defaults, f) =>
  if !defaults_last(defaults, 0, false) then refuse("a parameter with no default follows one that has a default")
  else typed(f, {defaults: defaults, name: "Function", params: params, returns: returns, members: {}})
// The same for a function whose last parameter takes the rest. No parameter of it has a default.
export function_rest(params, returns, defaults, f) =>
  if defaults_last(defaults, 0, true) && count(defaults) > 0 && !defaults_last(defaults, 0, false) then refuse("a parameter with no default follows one that has a default")
  else if any_function(defaults, 0) then refuse("a function whose last parameter takes the rest has a default")
  else typed(f, {rest: count(params) - 1, name: "Function", params: params, returns: returns, members: {}})
any_function(items, i) => i < count(items) && (kind(items[i]) == `function || any_function(items, i + 1))
export rest_misplaced() => refuse("a parameter that takes the rest is not the last")
defaults_last(defaults, i, seen) => i == count(defaults) || (if kind(defaults[i]) == `function then defaults_last(defaults, i + 1, true) else !seen && defaults_last(defaults, i + 1, false))
// Here a type is under itself and under no other.
export subtype(a, b) => truth(fits(a, b))
export loose = conformance.loose
// A field of a value by its name: its type, or what was raised with it, and `none` where it carries no such field.
raise = register(`error, rules.nothing)
export field(name, v) => if name == `type then type_of(v) else if name == `error then carried(v, `error, none) else refuse("no field " ++ spelling(name))
export raised(message) => typed(raise([], message), Error)
// A text of parts: each is a text, and `shown` asks a value's type for its text.
export shown = methods.shown
export joined(parts) => typed(joined_from(parts, 0, ""), String)
joined_from(parts, i, out) => if i == count(parts) then out else joined_from(parts, i + 1, out ++ parts[i])

// ---- Matching ----

// `matched` is handed a value, the clauses of a `when` in their order, and what to give where no clause
// fits; `matched_only` is the same with nothing to give, and refuses there. The value is evaluated once. What
// is given where none fits is an argument, evaluated only where it is needed.
//
// A clause is a pattern, the names the pattern binds, and a function of those names, in that order: what
// the clause gives where the value fits. No name is invented for what was bound, so a clause's function
// reads every other name as the text around the `when` does.
//
// A pattern is data:
//
//   any                       fits every value, and binds nothing
//   exactly(e)                fits a value equal to e
//   bound(`n)                 fits every value, and binds it to n
//   shaped({x: P, y: Q})      fits an object that has each name, where each entry fits its pattern
//   guarded(P, names, f)      fits where P fits and f holds of what P bound to the names
//   of_type(T, {x: P})        by name: fits a value of the type T that has each name as an entry, where
//                             each entry fits its pattern
//                             With no name it asks the type alone.
//   made_by(f, [P, Q])        by place: fits a value that f makes of arguments that fit the patterns,
//                             each in its place. f is a type or a function
//
// What makes a value is asked of the method `invert`: handed a value, it gives the
// arguments that would make it, an array, or `none` where there are none. A type carries it among its
// methods, and is asked only of a value of the type. A function carries it among the methods of what it
// carries as its type, and is asked of every value. What has no `invert` cannot be matched by place, and
// the pattern is refused whatever the value. So is a pattern that writes more places or fewer than
// `invert` gives arguments.
//
// A name written twice in one pattern is one binding: the value fits where both places hold equal values.
// Equal is the type's own `eq`, as `==` is, so a pattern and `==` never disagree.
export any = {p: `any}
export exactly(e) => {p: `exactly, value: e}
export bound(name) => {p: `bound, name: name}
export shaped(fields) => {p: `shaped, fields: fields}
export guarded(pattern, names, holds) => {p: `guarded, pattern: pattern, names: names, holds: holds}
// The place of a name a pattern asks that the type holds private, or -1: such a pattern is refused, in the
// type's own text too.
private_asked(t, fields, i) => if i == count(fields) then -1 else if is_private_in(members.named(t.members, key(fields, i), 0)) then i else private_asked(t, fields, i + 1)
is_private_in(e) => count(e) > 0 && e.kind == `private
export of_type(t, fields) => {p: `of_type, type: t, fields: fields}
export made_by(maker, places) => {p: `made_by, maker: maker, places: places}
export clause(pattern, names, fitting) => {pattern: pattern, names: names, fitting: fitting}
export matched(v, clauses, otherwise) => first_fit(v, clauses, 0, otherwise)
export matched_only(v, clauses) => first_fit(v, clauses, 0, unmatched(v))
// No clause of a `when` fits the value.
export unmatched(v) => refuse("no pattern fits " ++ shown(v))
first_fit(v, clauses, i, otherwise) => if i == count(clauses) then otherwise else tried(v, clauses, i, otherwise, fit(v, clauses[i].pattern, {}))
tried(v, clauses, i, otherwise, m) => if count(m) == 1 then apply(clauses[i].fitting, picked(m[0], clauses[i].names, 0, [])) else first_fit(v, clauses, i + 1, otherwise)
picked(b, names, i, out) => if i == count(names) then out else picked(b, names, i + 1, put(out, [], get(b, names[i])))
// What a pattern binds where the value fits, in a list of one, with what was bound before it; and [] where it does not.
fit(v, pattern, b) =>
  if pattern.p == `any then [b]
  else if pattern.p == `exactly then (if equal(v, pattern.value) then [b] else [])
  else if pattern.p == `bound then fit_name(v, pattern.name, b)
  else if pattern.p == `shaped then (if has_type(v, Object) then fit_fields(v, pattern.fields, 0, b) else [])
  else if pattern.p == `of_type && private_asked(pattern.type, pattern.fields, 0) >= 0 then refuse(spelling(key(pattern.fields, private_asked(pattern.type, pattern.fields, 0))) ++ " is private to " ++ members.introducer(members.named(pattern.type.members, key(pattern.fields, private_asked(pattern.type, pattern.fields, 0)), 0).symbols[0]))
  else if pattern.p == `of_type then (if fits(type_of(v), pattern.type) && (count(pattern.fields) == 0 || kind(v) == `structure) then fit_fields(v, pattern.fields, 0, b) else [])
  else if pattern.p == `made_by then (if kind(pattern.maker) == `function then fit_made(v, type_of(pattern.maker), true, pattern.places, b) else fit_made(v, pattern.maker, fits(type_of(v), pattern.maker), pattern.places, b))
  else if pattern.p == `guarded then held_of(fit(v, pattern.pattern, b), pattern.names, pattern.holds)
  else refuse("what is matched against is no pattern")
equal = methods.equal
fit_name(v, name, b) => if !has_key(b, name, 0) then [put(b, name, v)] else if equal(get(b, name), v) then [b] else []
fit_fields(v, fields, i, b) =>
  if i == count(fields) then [b]
  else if !has_key(v, key(fields, i), 0) then []
  else fit_rest(v, fields, i, fit(get(v, key(fields, i)), fields[i], b))
// `t` holds the methods of what makes the value; `asked` is false of a type the value is not of.
fit_made(v, t, asked, places, b) =>
  if count(members.named(t.members, `invert, 0)) == 0 then refuse("no invert on " ++ t.name)
  else if asked then fit_parts(apply(method(t, `invert), [v]), t, places, b)
  else []
fit_parts(parts, t, places, b) =>
  if has_type(parts, None) then []
  else if count(parts) != count(places) then refuse("the invert of " ++ t.name ++ " gives " ++ shown(typed(count(parts), Int)) ++ " argument(s), and the pattern writes " ++ shown(typed(count(places), Int)))
  else fit_places(parts, places, 0, b)
fit_places(parts, places, i, b) => if i == count(places) then [b] else fit_next(parts, places, i, fit(get(parts, i), places[i], b))
fit_next(parts, places, i, m) => if count(m) == 0 then [] else fit_places(parts, places, i + 1, m[0])
fit_rest(v, fields, i, m) => if count(m) == 0 then [] else fit_fields(v, fields, i + 1, m[0])
held_of(m, names, holds) => if count(m) == 1 && apply(holds, picked(m[0], names, 0, [])) then m else []

// ---- The notation ----

// A part of the tree that calls a function of this module, whatever the text has bound under that name.
calling(name, args, at) => {k: `apply, fn: {k: `from, module: "standard", name: name, at: at}, args: args, at: at}
is_calling(v) => v.k == `apply && v.fn.k == `from
datum(name, at) => {k: `symbol, name: name, at: at}

// A literal written out: a call that remembers the number as written, for a minus before it.
a_literal(what, v) => {k: `apply, fn: {k: `from, module: "standard", name: "literal", at: v.at}, args: [datum(what, v.at), v], at: v.at, written_as: v}
is_written(v) => is_calling(v) && has_key(v, `written_as, 0)
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
// What stands in brackets is no longer a number written out.
unwritten(v) => {k: v.k, fn: v.fn, args: v.args, at: v.at}

// What an operand by itself gives.
alone(v, at) =>
  if v.k == `int then a_literal("int", v)
  else if v.k == `float then a_literal("float", v)
  else if v.k == `text then a_literal("text", v)
  else if v.k == `truth then a_literal("truth", v)
  else if v.k == `list then calling("array", [v], v.at)
  else if v.k == `record then calling("object", [v], v.at)
  else if is_written(v) then unwritten(v)
  else v

// What follows an operand. The row is nested from the left, and its first part was given by `alone`.
application(f, args, at) => calling("applied", [f, {k: `list, items: args, at: at}], at)
after_operand(v, at) =>
  if is_calling(v) then v
  else if v.k == `apply then application(after_operand(v.fn, at), v.args, v.at)
  else if v.k == `dot then calling("member", [after_operand(v.object, at), datum(v.name.name, v.name.at)], v.at)
  else if v.k == `index then calling("at", [after_operand(v.object, at), v.index], v.at)
  else v

// A sign before an operand. A minus before a number written out is part of the number.
before_operand(v, at) =>
  if v.k != `unary then v
  else if v.op == "!" then application(datum("not", at), [v.operand], at)
  else if is_written(v.operand) && v.operand.written_as.bare then negative(v.operand.written_as, at)
  else application(datum("neg", at), [v.operand], at)
negative(n, at) =>
  if n.k == `float then a_literal("float", {k: `float, value: float.neg(n.value), at: at, written: n.written, bare: false})
  else if n.written == "9223372036854775808" then a_literal("int", {k: `int, value: -9223372036854775807 - 1, at: at, written: n.written, bare: false})
  else a_literal("int", {k: `int, value: -n.value, at: at, written: n.written, bare: false})

// A sign between two operands.
sign_name(sign) =>
  if sign == "+" then "add" else if sign == "-" then "sub" else if sign == "*" then "mul" else if sign == "/" then "div" else if sign == "%" then "mod"
  else if sign == "<" then "lt" else if sign == "<=" then "le" else if sign == ">" then "gt" else if sign == ">=" then "ge"
  else if sign == "==" then "eq" else if sign == "++" then "concat" else ""
between(before) => (sign, left, right, at) =>
  if sign == "&&" then calling("both", [left, right], at)
  else if sign == "||" then calling("either", [left, right], at)
  else if sign == "|>" then application(right, [left], at)
  else if sign == "!=" then application(datum("not", at), [application(datum("eq", at), [left, right], at)], at)
  else if sign_name(sign) != "" then application(datum(sign_name(sign), at), [left, right], at)
  else before(sign, left, right, at)

// ---- The forms that add a rule ----

name = allegretto.name
sign = allegretto.sign
word = allegretto.word
wide = allegretto.wide
seq = grammar.seq
opt = grammar.opt
giving = grammar.giving
read(name, at) => {k: `name, name: name, at: at}
nothing(at) => {k: `list, items: [], at: at}
one_byte(b) => bits.slice(b, 56, 8)

// `instanceof` and `subtypeof` are signs as tight as `<`, written as words.
type_signs = ["instanceof", "subtypeof"]
word_or_sign(sign) => t => if t == "instanceof" || t == "subtypeof" then word(t) else sign(t)
with_type_signs(row) => levels.row_ending(row.operand, row.last, row.levels, word_or_sign(row.sign), type_sign(between(row.make)))
type_sign(before) => (sign, left, right, at) =>
  if sign == "instanceof" then calling("conforms", [left, right], at)
  else if sign == "subtypeof" then calling("subtype", [left, right], at)
  else before(sign, left, right, at)

// What stands before an operand: `~T`, `F of v` and `error e`.
before_forms = [
  giving(seq([sign("~"), grammar.ref(`prefixed)]), (v, at) => calling("loose", [v[1]], at)),
  giving(seq([name, word("of"), grammar.ref(`prefixed)]), (v, at) => calling("field", [datum(v[0].name, v[0].at), v[2]], at)),
  giving(seq([word("error"), word("of"), grammar.ref(`prefixed)]), (v, at) => calling("field", [datum("error", at), v[2]], at)),
  giving(seq([word("error"), grammar.ref(`prefixed)]), (v, at) => calling("raised", [v[1]], at))]

// A text with parts in braces. 34 is the quote, 92 the stroke, 123 and 125 the braces. The plain bytes between
// two parts are read to the next quote or opening brace; a stroke marks the byte after it. The run looks as far as the byte that stops it.
plain_run = grammar.looking(grammar.term("the bytes of a text", (text, at) => run_from(text, at, 0), false, class.no_ranges, true), (text, at) => at + run_from(text, at, 0) + 1)
run_from(text, at, n) =>
  if grammar.byte(text, at + n) == 34 || grammar.byte(text, at + n) == 123 || grammar.byte(text, at + n) == -1 then n
  else if grammar.byte(text, at + n) == 92 && grammar.byte(text, at + n + 1) != -1 then run_from(text, at, n + 2)
  else run_from(text, at, n + 1)
unmarked(v, i, out) =>
  if i * 8 >= bits.length(v) then out
  else if bits.slice(v, i * 8, 8) == "\\" then unmarked(v, i + 2, out ++ marked_byte(bits.int(bits.slice(v, (i + 1) * 8, 8))))
  else unmarked(v, i + 1, out ++ bits.slice(v, i * 8, 8))
marked_byte(b) =>
  if b == 34 then "\"" else if b == 92 then "\\" else if b == 110 then "\n" else if b == 116 then "\t" else if b == 123 || b == 125 then one_byte(b)
  else refuse("a text marks a byte that is none of the six")
run_part = giving(plain_run, (v, at) => if bits.length(v) == 0 then [] else [a_literal("text", {k: `text, bytes: unmarked(v, 0, ""), at: at})])
braced_part = giving(seq([grammar.lit(one_byte(123)), wide, grammar.ref(`expression), wide, grammar.lit(one_byte(125)), run_part]), (v, at) => {shown: calling("shown", [v[2]], at), after: v[5]})
text_of_parts = giving(seq([grammar.lit("\""), run_part, braced_part, grammar.star(braced_part), sign("\"")]), (v, at) => calling("joined", [{k: `list, items: parts_from(v[3], 0, with_part(v[1], v[2])), at: at}], at))
with_part(out, p) => with_each(p.after, 0, put(out, [], p.shown))
with_each(l, i, out) => if i == count(l) then out else with_each(l, i + 1, put(out, [], l[i]))
parts_from(more, i, out) => if i == count(more) then out else parts_from(more, i + 1, with_part(out, more[i]))

// A text with no part in braces that marks a brace. Allegretto's own text marks four bytes and not the braces,
// so such a text is read here; every other text with no part is Allegretto's.
marked_run = grammar.looking(grammar.term("the bytes of a text that marks a brace", (text, at) => if marks_brace(text, at, 0) then run_from(text, at, 0) else -1, false, class.no_ranges, true), (text, at) => at + run_from(text, at, 0) + 1)
marks_brace(text, at, n) =>
  if grammar.byte(text, at + n) == 34 || grammar.byte(text, at + n) == 123 || grammar.byte(text, at + n) == -1 then false
  else if grammar.byte(text, at + n) == 92 then grammar.byte(text, at + n + 1) == 123 || grammar.byte(text, at + n + 1) == 125 || marks_brace(text, at, n + 2)
  else marks_brace(text, at, n + 1)
text_marked = giving(seq([grammar.lit("\""), marked_run, sign("\"")]), (v, at) => a_literal("text", {k: `text, bytes: unmarked(v[1], 0, ""), at: at}))
operand_forms = [text_of_parts, text_marked, giving(word("none"), (v, at) => {k: `from, module: "standard", name: "none", at: at})]

// A type as an annotation writes it. `(A, B) => R` is the signature of a function of an `A` and a `B` that gives
// an `R`: `Function.of([A, B], R)`. The arrow takes all to its right, so `(A) => (B) => R` gives a function that
// gives a function. A type applied to such a type is written `Array[(A) => R]`. Anything else is an expression.
// Only an annotation reads this way: elsewhere `(A) => R` is a function of a parameter named `A`.
// The text reads one way: an expression is read only where neither of the two forms before it stands.
signature_head = seq([allegretto.between("(", allegretto.listed(grammar.ref(`type)), ")"), sign("=>")])
applied_type = seq([type_head, allegretto.between("[", grammar.ref(`type), "]"), grammar.guard(grammar.alt([grammar.lit("."), grammar.lit("["), grammar.lit("(")]), false)])
type_forms = grammar.alt([
  giving(seq([signature_head, grammar.ref(`type)]), (v, at) => calling("signature_of", [calling("array", [{k: `list, items: v[0][0].v, at: at}], at), v[1]], at)),
  giving(applied_type, (v, at) => calling("at", [v[0], v[1].v], at)),
  giving(seq([grammar.guard(signature_head, false), grammar.guard(applied_type, false), grammar.ref(`operators)]), (v, at) => v[2])])

// A function with types. A parameter is a name, with a type or without one; R may follow the brackets.
// Three dots before the last parameter's name: it takes every argument left, as an array.
parameter = grammar.alt([
  giving(seq([sign("..."), name]), (v, at) => {name: v[1], type: [], default: [], rest: true}),
  giving(seq([name, opt(seq([sign(":"), grammar.ref(`type)])), opt(seq([sign("="), grammar.ref(`expression)]))]), (v, at) => {name: v[0], type: v[1], default: v[2], rest: false})])
typed_head = seq([allegretto.between("(", allegretto.listed(parameter), ")"), opt(seq([sign(":"), grammar.ref(`type)]))])
// Not Allegretto's function, which writes no type.
not_plain = grammar.guard(seq([allegretto.parameters, grammar.lit("=>")]), false)
names_of(ps, i, out) => if i == count(ps) then out else names_of(ps, i + 1, put(out, [], ps[i].name))
types_of(ps, i, out, at) => if i == count(ps) then out else types_of(ps, i + 1, put(out, [], if count(ps[i].type) == 0 then nothing(at) else ps[i].type[0][1]), at)
// The body with a claim before it for each parameter that has a type, the last parameter's claim innermost.
claimed(ps, i, body, at) =>
  if i == count(ps) then body
  else if count(ps[i].type) == 0 then claimed(ps, i + 1, body, at)
  else calling("in_turn", [calling("claim_that", [calling("conforms", [read(ps[i].name.name, ps[i].name.at), ps[i].type[0][1]], at)], at), claimed(ps, i + 1, body, at)], at)
// The body reads the parameter as it was handed:
// the claim is what a path knows of it, and nothing writes a type on the value.
returned(r, body, at) => if count(r) == 0 then body else calling("returning", [r[0][1], body], at)
// A parameter's default is a function of the parameters before it.
any_default(ps, i) => i < count(ps) && (count(ps[i].default) == 1 || any_default(ps, i + 1))
defaults_of(ps, i, out, at) => if i == count(ps) then out else defaults_of(ps, i + 1, put(out, [], if count(ps[i].default) == 0 then nothing(at) else {k: `lambda, params: names_before(ps, i, 0, []), body: ps[i].default[0][1], at: at}), at)
names_before(ps, n, i, out) => if i == n then out else names_before(ps, n, i + 1, put(out, [], ps[i].name))
rest_at(ps, i) => if i == count(ps) then -1 else if ps[i].rest then i else rest_at(ps, i + 1)
function_with_types(ps, r, body, at) =>
  if rest_at(ps, 0) >= 0 && rest_at(ps, 0) != count(ps) - 1 then calling("rest_misplaced", [], at)
  else if rest_at(ps, 0) >= 0 then calling("function_rest", [
    {k: `list, items: types_of(ps, 0, [], at), at: at},
    if count(r) == 0 then nothing(at) else r[0][1],
    {k: `list, items: defaults_of(ps, 0, [], at), at: at},
    {k: `lambda, params: names_of(ps, 0, []), body: returned(r, claimed(ps, 0, body, at), at), at: at}], at)
  else if any_default(ps, 0) then calling("function_with", [
    {k: `list, items: types_of(ps, 0, [], at), at: at},
    if count(r) == 0 then nothing(at) else r[0][1],
    {k: `list, items: defaults_of(ps, 0, [], at), at: at},
    {k: `lambda, params: names_of(ps, 0, []), body: returned(r, claimed(ps, 0, body, at), at), at: at}], at)
  else calling("function_of", [
    {k: `list, items: types_of(ps, 0, [], at), at: at},
    if count(r) == 0 then nothing(at) else r[0][1],
    {k: `lambda, params: names_of(ps, 0, []), body: returned(r, claimed(ps, 0, body, at), at), at: at}], at)

typed_function = giving(seq([not_plain, typed_head, sign("=>"), grammar.ref(`expression)]), (v, at) => function_with_types(v[1][0].v, v[1][1], v[3], at))
// One parameter with its type and no brackets: `x: Int => x * 2`.
typed_one = giving(seq([name, sign(":"), grammar.ref(`type), sign("=>"), grammar.ref(`expression)]), (v, at) => function_with_types([{name: v[0], type: [[0, v[2]]], default: [], rest: false}], [], v[4], at))

// ---- Matching ----

// A pattern as the text writes it: `_`; a shape in braces (bytes 123 and 125), each entry a name or a name with a pattern; or an
// expression. An expression that is one name is a name: it is compared where something binds it, and bound
// otherwise. Any other expression is compared. An entry of a shape that is a name alone, `{x}`, always binds
// the name, whatever binds it outside: the entry is named for the field, not for a value to compare with.
lay = allegretto.layout
any_word = word("_")
shape_entry = grammar.alt([
  giving(seq([name, sign(":"), grammar.ref(`pattern)]), (v, at) => {name: v[0], pattern: v[2]}),
  giving(name, (v, at) => {name: v, pattern: {pk: `field, name: v}})])
// The type a pattern names: a name, or a member of a module under a name.
type_head = giving(seq([name, grammar.star(giving(seq([sign("."), name]), (v, at) => v[1]))]), (v, at) => head_tree(read(v[0].name, v[0].at), v[1], 0))
head_tree(t, more, i) => if i == count(more) then t else head_tree(calling("member", [t, datum(more[i].name, more[i].at)], more[i].at), more, i + 1)
open_brace = one_byte(123)
pattern_forms = grammar.alt([
  giving(seq([type_head, allegretto.between(open_brace, allegretto.listed(shape_entry), one_byte(125))]), (v, at) => {pk: `of_type, type: v[0], fields: v[1].v, at: at}),
  giving(seq([type_head, allegretto.between("(", allegretto.listed(grammar.ref(`pattern)), ")")]), (v, at) => {pk: `made_by, type: v[0], places: v[1].v, at: at}),
  giving(any_word, (v, at) => {pk: `any, at: at}),
  giving(allegretto.between(one_byte(123), allegretto.listed(shape_entry), one_byte(125)), (v, at) => {pk: `shaped, fields: v.v, at: at}),
  giving(seq([grammar.guard(grammar.lit(open_brace), false), grammar.guard(any_word, false), grammar.guard(seq([type_head, grammar.alt([grammar.lit(open_brace), grammar.lit("(")])]), false), grammar.ref(`operators)]), (v, at) => if v[3].k == `name then {pk: `name, name: {name: v[3].name, at: v[3].at}} else {pk: `exactly, value: v[3]})])
// A clause: `is P then e`, or `is P and c then e`.
a_clause = giving(seq([word("is"), grammar.ref(`pattern), opt(seq([word("and"), grammar.ref(`conditions)])), allegretto.bare_word("then"), grammar.ref(`body)]), (v, at) => {pattern: v[1], guard: v[2], body: v[4], at: at})
clauses_from(first, more, i, out) => if i == count(more) then out else clauses_from(first, more, i + 1, put(out, [], more[i]))
// The clauses stand on the line of the `when`, with an `else` after them or none; or each on a line of its own, in a block.
when_forms = [
  giving(seq([word("when"), grammar.ref(`operators), lay.sameline, a_clause, grammar.star(giving(seq([allegretto.gap, a_clause]), (v, at) => v[1])), opt(giving(seq([allegretto.gap, allegretto.bare_word("else"), grammar.ref(`body)]), (v, at) => v[2]))]), (v, at) =>
    when_of(v[1], clauses_from(v[3], v[4], 0, [v[3]]), v[5], at)),
  giving(seq([word("when"), grammar.ref(`operators), lay.indent, a_clause, grammar.star(giving(seq([lay.newline, a_clause]), (v, at) => v[1])), lay.dedent]), (v, at) =>
    when_of(v[1], clauses_from(v[3], v[4], 0, [v[3]]), [], at))]

// The names a pattern writes, each once, in the order written.
pattern_names(p, out) =>
  if p.pk == `name || p.pk == `field then with_symbol(out, symbol(p.name.name), 0)
  else if p.pk == `shaped || p.pk == `of_type then fields_names(p.fields, 0, out)
  else if p.pk == `made_by then places_names(p.places, 0, out)
  else out
places_names(places, i, out) => if i == count(places) then out else places_names(places, i + 1, pattern_names(places[i], out))
fields_names(fields, i, out) => if i == count(fields) then out else fields_names(fields, i + 1, pattern_names(fields[i].pattern, out))
with_symbol(out, s, i) => if i == count(out) then put(out, [], s) else if out[i] == s then out else with_symbol(out, s, i + 1)
// The names a pattern binds whatever binds them outside: the entries of a shape written as a name alone.
field_names(p, out) =>
  if p.pk == `field then with_symbol(out, symbol(p.name.name), 0)
  else if p.pk == `shaped || p.pk == `of_type then fields_fields(p.fields, 0, out)
  else if p.pk == `made_by then places_fields(p.places, 0, out)
  else out
places_fields(places, i, out) => if i == count(places) then out else places_fields(places, i + 1, field_names(places[i], out))
fields_fields(fields, i, out) => if i == count(fields) then out else fields_fields(fields, i + 1, field_names(fields[i].pattern, out))
all_names(clauses, i, out) => if i == count(clauses) then out else all_names(clauses, i + 1, pattern_names(clauses[i].pattern, out))
among(l, s, i) => i < count(l) && (l[i] == s || among(l, s, i + 1))
only_among(l, keep, i, out) => if i == count(l) then out else only_among(l, keep, i + 1, if among(keep, l[i], 0) then put(out, [], l[i]) else out)
// What the form places: the value, and each clause's condition and body, and each expression a pattern compares with.
when_parts(clauses, i, out) => if i == count(clauses) then out else when_parts(clauses, i + 1, put(if count(clauses[i].guard) == 0 then compared(clauses[i].pattern, out) else put(compared(clauses[i].pattern, out), [], clauses[i].guard[0][1]), [], clauses[i].body))
compared(p, out) =>
  if p.pk == `exactly then put(out, [], p.value)
  else if p.pk == `shaped then compared_in(p.fields, 0, out)
  else if p.pk == `of_type then compared_in(p.fields, 0, put(out, [], p.type))
  else if p.pk == `made_by then compared_at(p.places, 0, put(out, [], p.type))
  else out
compared_at(places, i, out) => if i == count(places) then out else compared_at(places, i + 1, compared(places[i], out))
compared_in(fields, i, out) => if i == count(fields) then out else compared_in(fields, i + 1, compared(fields[i].pattern, out))
// The whole form asks which of the names its patterns write are bound. One that is bound is compared; one that
// is not is bound by the pattern, to the parameter of that name of the clause's function.
when_of(v, clauses, otherwise, at) =>
  names.use_bindings(all_names(clauses, 0, []), when_parts(clauses, 0, with_each(otherwise, 0, [v, {k: `from, module: "standard", name: "any", at: at}])), (bound, unbound) =>
    if count(otherwise) == 0 then calling("matched_only", [v, {k: `list, items: clause_trees(clauses, unbound, 0, []), at: at}], at)
    else calling("matched", [v, {k: `list, items: clause_trees(clauses, unbound, 0, []), at: at}, otherwise[0]], at), at)
clause_trees(clauses, unbound, i, out) => if i == count(clauses) then out else clause_trees(clauses, unbound, i + 1, put(out, [], clause_tree(clauses[i], field_names(clauses[i].pattern, only_among(pattern_names(clauses[i].pattern, []), unbound, 0, [])))))
clause_tree(c, binds) => calling("clause", [guarded_tree(c, binds), symbols_tree(binds, c.at), function_of_names(binds, c.body, c.at)], c.at)
guarded_tree(c, binds) =>
  if count(c.guard) == 0 then pattern_tree(c.pattern, binds, c.at)
  else calling("guarded", [pattern_tree(c.pattern, binds, c.at), symbols_tree(binds, c.at), function_of_names(binds, c.guard[0][1], c.at)], c.at)
symbols_tree(binds, at) => {k: `list, items: symbols_from(binds, at, 0, []), at: at}
symbols_from(binds, at, i, out) => if i == count(binds) then out else symbols_from(binds, at, i + 1, put(out, [], datum(spelling(binds[i]), at)))
function_of_names(binds, body, at) => {k: `lambda, params: params_from(binds, at, 0, []), body: body, at: at}
params_from(binds, at, i, out) => if i == count(binds) then out else params_from(binds, at, i + 1, put(out, [], {name: spelling(binds[i]), at: at}))
pattern_tree(p, binds, at) =>
  if p.pk == `any then {k: `from, module: "standard", name: "any", at: at}
  else if p.pk == `exactly then calling("exactly", [p.value], at)
  else if p.pk == `field then calling("bound", [datum(p.name.name, p.name.at)], at)
  else if p.pk == `name then (if among(binds, symbol(p.name.name), 0) then calling("bound", [datum(p.name.name, p.name.at)], at) else calling("exactly", [read(p.name.name, p.name.at)], at))
  else if p.pk == `of_type then calling("of_type", [p.type, {k: `record, fields: shape_fields(p.fields, binds, at, 0, []), at: at}], at)
  else if p.pk == `made_by then calling("made_by", [p.type, {k: `list, items: place_trees(p.places, binds, at, 0, []), at: at}], at)
  else calling("shaped", [{k: `record, fields: shape_fields(p.fields, binds, at, 0, []), at: at}], at)
place_trees(places, binds, at, i, out) => if i == count(places) then out else place_trees(places, binds, at, i + 1, put(out, [], pattern_tree(places[i], binds, at)))
shape_fields(fields, binds, at, i, out) => if i == count(fields) then out else shape_fields(fields, binds, at, i + 1, put(out, [], {k: `named, name: fields[i].name, value: pattern_tree(fields[i].pattern, binds, at)}))

// ---- Conditions ----

// `and` and `or` between expressions: both(a, b) and either(a, b), as `&&` and `||` give. They are words, and
// looser than every sign: `a == b and c || d` is `(a == b) and (c || d)`. `or` is looser than `and`. The last
// operand may be a form that takes all that follows it, as in a row of signs. A pattern is read without them,
// so the `and` after a pattern begins the clause's condition.
condition_levels = [levels.level(`or_word, ["or"], `left), levels.after(levels.level(`and_word, ["and"], `left), [`or_word])]
conditions = levels.row_ending(grammar.ref(`operators), grammar.ref(`taking), condition_levels, word, (sign, left, right, at) =>
  if sign == "and" then calling("both", [left, right], at) else calling("either", [left, right], at))

taking_forms = [typed_function, typed_one, when_forms[0], when_forms[1]]

// The lines: a binding with a type, and a function with types under a name. A binding with a type is a claim,
// and a claim is needed where it is made: the binding is started when the statements reach its line, as
// Allegretto's `x <- e` is, and not when something first reads it. So a type that does not hold refutes the text
// though nothing reads the name, and a statement above the line that needs the name is refused.
line_forms = [
  giving(seq([opt(word("export")), name, sign(":"), grammar.ref(`type), grammar.lit("="), grammar.ref(`body)]), (v, at) =>
    {header: false, k: `arrow, name: v[1], value: calling("conforming", [v[5], v[3]], at), exported: count(v[0]) == 1, at: at}),
  giving(seq([opt(word("export")), grammar.guard(seq([allegretto.plain_name, allegretto.parameters, grammar.lit("=>")]), false), allegretto.plain_name, typed_head, grammar.lit("=>"), grammar.ref(`body)]), (v, at) =>
    {header: false, k: `binding, name: v[2], value: function_with_types(v[3][0].v, v[3][1], v[5], at), exported: count(v[0]) == 1, at: at})]
// A type's definition under a name: the binding hands the name to the type. The binding is Allegretto's own
// line; where what it binds is `Type.define(…)` written directly, the value is given the name.
is_member_of(v, object, name) => is_calling(v) && v.fn.name == "member" && v.args[0].k == `name && v.args[0].name == object && v.args[1].name == name
is_definition(v) => is_calling(v) && v.fn.name == "applied" && (is_member_of(v.args[0], "Type", "define") || is_member_of(v.args[0], "Type", "generic") || is_member_of(v.args[0], "Interface", "define"))
// `N = T.where(f)` names the constrained type N too. `where` may be a method of another value: `where_named`
// gives back what is no type as it is.
is_where(v) => is_calling(v) && v.fn.name == "applied" && is_calling(v.args[0]) && v.args[0].fn.name == "member" && v.args[0].args[1].name == "where"
// A definition written with private members. The spec is the first argument, an object written out. Each
// `private(e)` in it is private_member(key, e), and the text of every entry reads this type's private
// members with the key. The key is the type's own: one key of the module for each such line, so the text of
// one type does not hold the key of another. The line says the key's name in `keyed`, and the module is given
// a header line for each (`with_private_keys`). The name is spelled from the type's name and the place of the
// line, and holds a space, so no text writes it and no two lines share it.
key_of(t) => "private key " ++ t.name ++ " " ++ int.text(t.at.start.index)
key_read(t, at) => read(key_of(t), at)
spec_written(v) => count(v.args[1].items) > 0 && is_calling(v.args[1].items[0]) && v.args[1].items[0].fn.name == "object" && v.args[1].items[0].args[0].k == `record
is_private(v) => is_calling(v) && v.fn.name == "applied" && v.args[0].k == `name && v.args[0].name == "private" && count(v.args[1].items) == 1
has_private(v) => is_definition(v) && spec_written(v) && any_private(v.args[1].items[0].args[0].fields, 0)
any_private(fields, i) => i < count(fields) && (fields[i].k == `named && is_private(fields[i].value) || any_private(fields, i + 1))
private_names(fields, i, out) => if i == count(fields) then out else private_names(fields, i + 1, if fields[i].k == `named && is_private(fields[i].value) then put(out, [], fields[i].name.name) else out)
with_private(v, t) => with_spec(v, v.args[1].items[0], v.args[1].items[0].args[0], t)
with_spec(v, object, record, t) => put(v, `args, [v.args[0], put(v.args[1], `items, first_as(v.args[1].items, put(object, `args, [put(record, `fields, own_fields(record.fields, private_names(record.fields, 0, []), t, 0, []))]), 1, []))])
first_as(items, first, i, out) => if i == count(items) then joined_items([first], out, 0) else first_as(items, first, i + 1, put(out, [], items[i]))
joined_items(a, b, i) => if i == count(b) then a else joined_items(put(a, [], b[i]), b, i + 1)
own_fields(fields, names, t, i, out) =>
  if i == count(fields) then out
  else if fields[i].k != `named then own_fields(fields, names, t, i + 1, put(out, [], fields[i]))
  else if is_private(fields[i].value) then own_fields(fields, names, t, i + 1, put(out, [], put(fields[i], `value, calling("private_member", [key_read(t, fields[i].value.at), own_text(fields[i].value.args[1].items[0], names, t)], fields[i].value.at))))
  else own_fields(fields, names, t, i + 1, put(out, [], put(fields[i], `value, own_text(fields[i].value, names, t))))
// The text of an entry, with each read of a private member and each sign that is one made the type's own.
own_text(v, names, t) =>
  if kind(v) != `structure then v
  else if count(v) == 0 || kind(key(v, 0)) != `symbol || key(v, 0) != `k then own_each(v, names, t, 0, [])
  else if is_calling(v) && v.fn.name == "member" && v.args[1].k == `symbol && named_among(names, v.args[1].name, 0) then calling("own_member", [key_read(t, v.at), read(t.name, v.at), own_text(v.args[0], names, t), v.args[1]], v.at)
  else if is_calling(v) && v.fn.name == "applied" && v.args[0].k == `symbol && named_among(names, v.args[0].name, 0) then calling("own_applied", [key_read(t, v.at), read(t.name, v.at), v.args[0], own_text(v.args[1], names, t)], v.at)
  else own_each(v, names, t, 0, [])
own_each(v, names, t, i, out) => if i == count(v) then out else own_each(v, names, t, i + 1, put(out, key(v, i), own_text(v[i], names, t)))
named_among(names, n, i) => i < count(names) && (names[i] == n || named_among(names, n, i + 1))
// The module of a text declares the key of each type it defines with private members. A line of a block
// inside a function may be such a definition too, so the lines are looked through; where a part was written
// holds no line.
with_private_keys(tree, at) => with_keys(tree, keys_in(tree.items, 0, []), 0)
with_keys(tree, names, i) => if i == count(names) then tree else with_keys(put(tree, `headers, put(tree.headers, [], {header: true, k: `key, name: {name: names[i], at: tree.at}, pairs: [], without: [], at: tree.at})), names, i + 1)
keys_in(v, i, out) =>
  if i == count(v) then out
  else if kind(key(v, i)) == `symbol && key(v, i) == `keyed then keys_in(v, i + 1, if named_among(out, v[i], 0) then out else put(out, [], v[i]))
  else if kind(key(v, i)) == `symbol && key(v, i) == `at then keys_in(v, i + 1, out)
  else if kind(v[i]) == `structure then keys_in(v, i + 1, keys_in(v[i], 0, out))
  else keys_in(v, i + 1, out)
naming(v, at) =>
  if v.k == `binding && has_private(v.value) then {header: false, k: `binding, name: v.name, value: calling("type_named", [datum(v.name.name, v.name.at), with_private(v.value, v.name)], at), exported: v.exported, at: v.at, keyed: key_of(v.name)}
  else if v.k == `binding && is_where(v.value) then {header: false, k: `binding, name: v.name, value: calling("where_named", [datum(v.name.name, v.name.at), v.value], at), exported: v.exported, at: v.at}
  else if v.k == `binding && is_definition(v.value) then {header: false, k: `binding, name: v.name, value: calling("type_named", [datum(v.name.name, v.name.at), v.value], at), exported: v.exported, at: v.at} else v

with_forms(form, more) => grammar.alt(with_each(more, 0, [form]))

export language = [
  change.reserve(`keywords, ["none", "when", "is", "of", "and", "or", "error", "instanceof", "subtypeof"]),
  change.add(`pattern, pattern_forms),
  change.add(`type, type_forms),
  change.add(`conditions, conditions),
  change.wrap(`expression, form => grammar.alt([grammar.ref(`taking), grammar.ref(`conditions)])),
  change.wrap(`primary, form => with_forms(grammar.giving(form, alone), operand_forms)),
  change.wrap(`applied, form => grammar.giving(form, after_operand)),
  change.wrap(`prefixed, form => with_forms(grammar.giving(form, before_operand), before_forms)),
  change.wrap(`taking, form => with_forms(grammar.giving(form, before_operand), taking_forms)),
  change.wrap(`operators, form => with_type_signs(levels.with_signs(form, `ordered, type_signs).row)),
  change.wrap(`module, form => grammar.giving(form, with_private_keys)),
  change.wrap(`line, form => grammar.alt([grammar.giving(form, naming), line_forms[0], line_forms[1]]))]
