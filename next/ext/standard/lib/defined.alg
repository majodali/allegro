// A type a program defines, and an interface.
//
// A module of its own:
// a module is as small as it can be with no
// dependency that goes round.
import conformance
import members
import methods
import types
import value

typed = value.typed
type_of = types.type_of
has_type = types.has_type
truth = types.truth
Type = types.Type
Int = types.Int
Object = types.Object
String = types.String
Array = types.Array
fits = conformance.fits
conforms = conformance.conforms
is_signature = conformance.is_signature
signature_fits = conformance.signature_fits
signature_text = conformance.signature_text
shown = methods.shown
equal = methods.equal
open_brace = bits.slice(123, 56, 8)
close_brace = bits.slice(125, 56, 8)
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
introducer = members.introducer

// `Type.define(spec, ...bundles)`: a type. It holds its name and one collection of members, each a record
// that says its kind (the kinds are listed in
// next/ext/standard/lib/members.alg, which holds the collection). A type in the spec is a field and a function is a method this type
// defines. Four methods are written in: `new`, which `Point(3, 4)` asks; `invert`, which the pattern
// `Point(a, b)` asks; `eq` and `shown`, where the spec writes none.
// A type is named by the binding that holds its definition (`type_named`), and by its spec where none does.
export define = types.with_rest((spec, bundles) => defined(spec, bundles), 1)
defined(spec, bundles) =>
  if !has_type(spec, Object) then refuse("the spec of Type.define is no Object")
  else if !each_a_type(bundles, 0) then refuse("a bundle of Type.define is no type")
  else if !each_a_member(spec, 0) then refuse("an entry of the spec of Type.define is no type and no function")
  else if !each_private_written(spec, 0) then refuse("what private takes is no type and no function")
  else if drawn_private(spec, bundles, 0) >= 0 then refuse(spelling(key(spec, drawn_private(spec, bundles, 0))) ++ " is private to " ++ holder_of(key(spec, drawn_private(spec, bundles, 0)), bundles, 0).name)
  else if any_marker(spec, 0) && of_values(bundles, 0) >= 0 then refuse("Type.define draws " ++ bundles[of_values(bundles, 0)].name ++ ", whose values are no structures, into a type with private members")
  else if any_marker(spec, 0) then private_type(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles, first_key(spec, 0))
  else if of_values(bundles, 0) >= 0 && (any_field(spec, 0) || drawn_field(bundles, 0)) then refuse("Type.define draws " ++ bundles[of_values(bundles, 0)].name ++ ", whose values are no structures, into a type with fields")
  else if of_values(bundles, 0) >= 0 then values_type(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles, bundles[of_values(bundles, 0)])
  else named_by(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles)
// A type drawn whose values are not structures, and no field in the spec: the type's values are of that kind
// still. It holds what it drew,
// the constraints among them, and the spec's methods. Its `new` takes a value its base makes and writes this
// type on it. No method is written in for a record: the base's stand.
of_values(bundles, i) => if i == count(bundles) then -1 else if says_values(bundles[i]) then i else of_values(bundles, i + 1)
says_values(t) => count(t) > 2 && key(t, 2) == `values
// A type with fields does not draw a type whose values are not structures.
// The fields are the spec's or a drawn type's.
drawn_field(bundles, i) => i < count(bundles) && (!says_values(bundles[i]) && fields_count(bundles[i].members, 0, 0) > 0 || drawn_field(bundles, i + 1))
any_field(spec, i) => i < count(spec) && (kind(spec[i]) != `function && !is_signature(spec[i]) || any_field(spec, i + 1))
values_type(name, spec, bundles, base) => built_of(name, with_base_new(name, base, own_members(spec, name, 0, drawn_members(bundles, 0, members.empty))), base.values)
built_of(name, ms, values) => if members.size(ms) < 0 then refuse("no members") else {name: name, members: ms, values: values}
with_base_new(from, base, ms) => written_over(`new, from, ms, members.named(ms, `new, 0), types.with_rest((t, args) => base_made(base, t, args), 1))
// The value a base makes of the arguments, with the type `t` written on it. A type that has no `new`, as `Int`,
// takes one value that conforms to it.
base_made(base, t, args) => made_by(base, t, args, members.named(base.members, `new, 0))
made_by(base, t, args, new) =>
  if count(new) > 0 then types.called(new.f, with_first(t, args, 0, [t]))
  else if count(args) != 1 then refuse(t.name ++ " takes 1 argument(s), and " ++ shown(typed(count(args), Int)) ++ " are written")
  else then(claim(conforms(args[0], base)), typed(args[0], t))
with_first(t, args, i, out) => if i == count(args) then out else with_first(t, args, i + 1, put(out, [], args[i]))
// `T.where(f)`: a constrained type. It holds each member `T` holds and one constraint more, under
// a symbol of its own, and its values are of the kind `T`'s are. Its `new` makes the value as `T` does and
// claims the constraint of it.
export constrained = (t, f) =>
  if kind(f) != `function then refuse("the constraint of where is no function")
  else constrained_as("(" ++ t.name ++ " & _)", t, f)
constrained_as(name, t, f) => shaped(name, t, with_claimed_new(name, t, f, with_constraint(t.members, members.constraint_of(f, [members.member_symbol(name, `constraint)]))))
with_constraint(ms, e) => if members.based(ms, `constraint, 0) < 0 then members.put_named(ms, `constraint, e) else members.beside(ms, `constraint, e)
with_claimed_new(from, t, f, ms) => members.put_named(ms, `new, members.method_of(types.with_rest((ty, args) => claimed_of(f, base_made(t, ty, args)), 1), [members.member_symbol(from, `new)], false))
claimed_of(f, v) => then(claim(apply(f, [v])), v)
shaped(name, t, ms) => if says_values(t) then {name: name, members: ms, values: t.values} else {name: name, members: ms}
named_by(name, spec, bundles) => built(name, with_records(spec, name, own_members(spec, name, 0, drawn_members(bundles, 0, members.empty))))
// The members are counted first: an argument is worked out only where it is read, and a refusal among them
// must not wait for the first value made.
built(name, ms) => if members.size(ms) < 0 then refuse("no members") else {name: name, members: ms}
undefined_at(ms, i) => if i == members.size(ms) then -1 else if members.nth(ms, i).kind == `declared then i else undefined_at(ms, i + 1)
each_a_type(items, i) => i == count(items) || has_type(items[i], Type) && each_a_type(items, i + 1)
each_a_member(spec, i) => i == count(spec) || (kind(spec[i]) == `function || is_marker(spec[i]) || has_type(spec[i], Type)) && each_a_member(spec, i + 1)
spec_text(spec, i, out) => if i == count(spec) then out else spec_text(spec, i + 1, out ++ (if i == 0 then "" else ", ") ++ spelling(key(spec, i)) ++ ": " ++ (if kind(spec[i]) == `function then "Function" else if is_marker(spec[i]) then "private" else spec[i].name))

// ---- Private members ----
// What `private(e)` gives the spec (`private_member` of next/ext/standard/lib/standard.alg): `e`, a type or a
// function, and the key of the module that defines the type. The type holds the member's name and no more,
// {kind: `private}, so that a refusal can name it. What each private member is, the type holds in one entry
// under the key: {secret: a field's record, bump: a method's record}. A value holds its private fields in one
// entry under the key too. Neither entry is counted or reached by a place, so `invert`, the arguments of a
// pattern by place and what a value shows pass them over.
is_marker(e) => kind(e) == `structure && count(carried(e, `type, [])) == 0 && count(e) == 2 && key(e, 0) == `private && key(e, 1) == `key
any_marker(spec, i) => i < count(spec) && (is_marker(spec[i]) || any_marker(spec, i + 1))
first_key(spec, i) => if is_marker(spec[i]) then spec[i].key else first_key(spec, i + 1)
each_private_written(spec, i) => i == count(spec) || (!is_marker(spec[i]) || kind(spec[i].private) == `function || has_type(spec[i].private, Type) && !is_signature(spec[i].private)) && each_private_written(spec, i + 1)
// The place in the spec of an entry whose name a type drawn holds private, or -1; and the type that holds it.
drawn_private(spec, bundles, i) => if i == count(spec) then -1 else if count(holder_of(key(spec, i), bundles, 0)) > 0 then i else drawn_private(spec, bundles, i + 1)
holder_of(name, bundles, i) => if i == count(bundles) then [] else if is_private(members.named(bundles[i].members, name, 0)) then bundles[i] else holder_of(name, bundles, i + 1)
is_private(e) => count(e) > 0 && e.kind == `private
// A private member takes a name that nothing drawn has.
private_type(name, spec, bundles, k) => private_over(name, spec, k, drawn_members(bundles, 0, members.empty), 0)
private_over(name, spec, k, drawn, i) =>
  if i == count(spec) then private_built(name, spec, k, with_records(spec, name, own_members(spec, name, 0, drawn)))
  else if is_marker(spec[i]) && members.based(drawn, key(spec, i), 0) >= 0 then refuse("cannot declare " ++ spelling(key(spec, i)) ++ " private: " ++ introducer(members.nth(drawn, members.based(drawn, key(spec, i), 0)).symbols[0]) ++ " holds it")
  else private_over(name, spec, k, drawn, i + 1)
private_built(name, spec, k, ms) => if members.size(ms) < 0 then refuse("no members") else put({name: name, members: with_private_records(spec, name, k, ms)}, k, hidden_members(spec, name, 0, {}))
hidden_members(spec, from, i, out) =>
  if i == count(spec) then out
  else if !is_marker(spec[i]) then hidden_members(spec, from, i + 1, out)
  else hidden_members(spec, from, i + 1, put(out, key(spec, i), if kind(spec[i].private) == `function then types.method_of(from, key(spec, i), spec[i].private) else members.field_of(spec[i].private, [members.member_symbol(from, key(spec, i))])))
// `new` takes the private fields among the others, in the order the spec writes them, and `eq` compares them.
// A type that is abstract keeps the `new` that says so, and a spec that writes `eq` keeps its own.
with_private_records(spec, from, k, ms) => private_eq(spec, from, k, if undefined_at(ms, 0) >= 0 then ms else written_over(`new, from, ms, [], types.with_rest((t, args) => made_private(spec, k, t, args), 1)))
private_eq(spec, from, k, ms) => if has_key(spec, `eq, 0) && kind(get(spec, `eq)) == `function then ms else written_over(`eq, from, ms, [], (a, b) => truth(type_of(b).name == type_of(a).name && each_equal(a, b, 0) && each_equal(hidden_values(get(a, k), 0, []), hidden_values(get(b, k), 0, []), 0)))
hidden_values(h, i, out) => if i == count(h) then out else hidden_values(h, i + 1, put(out, [], h[i]))
made_private(spec, k, t, args) =>
  if count(args) != all_fields(t.members, 0, 0) then refuse(t.name ++ " takes " ++ shown(typed(all_fields(t.members, 0, 0), Int)) ++ " argument(s), and " ++ shown(typed(count(args), Int)) ++ " are written")
  else typed(put(entries_of(t.members, args, 0, 0, {}), k, hidden_of(spec, t.members, args, 0, 0, {})), t)
is_a_field(e) => e.kind == `field || e.kind == `private && e.field
all_fields(ms, i, n) => if i == members.size(ms) then n else all_fields(ms, i + 1, if is_a_field(members.nth(ms, i)) then n + 1 else n)
hidden_of(spec, ms, args, i, k, out) =>
  if i == members.size(ms) then out
  else if !is_a_field(members.nth(ms, i)) then hidden_of(spec, ms, args, i + 1, k, out)
  else if members.nth(ms, i).kind == `field then hidden_of(spec, ms, args, i + 1, k + 1, out)
  else hidden_of(spec, ms, args, i + 1, k + 1, put(out, members.base_of(ms, i), then(claim(conforms(args[k], get(spec, members.base_of(ms, i)).private)), args[k])))
has_hidden_field(ms, i) => i < members.size(ms) && (members.nth(ms, i).kind == `private && members.nth(ms, i).field || has_hidden_field(ms, i + 1))
// Drawing a bundle copies its members in, bundle by bundle in
// the order written, and then the spec's own. So the fields of a type drawn come before the spec's.
// The rules:
//   A member is named by its symbols. Drawn twice under one symbol it is one member, and the one drawn last
//   stands; a member asked for does not take the place of one defined.
//   Two members of one base name and no symbol in common are held apart.
//   A method that is not given and a computed member are not drawn.
drawn_members(bundles, i, out) => if i == count(bundles) then out else drawn_members(bundles, i + 1, members_in(bundles[i].members, 0, out))
members_in(ms, i, out) => if i == members.size(ms) then out else members_in(ms, i + 1, drawn_in(members.base_of(ms, i), members.nth(ms, i), out))
drawn_in(b, e, out) => if members.drawable(e) then drawn_member(b, e, out, members.sharing(out, e.symbols, 0), members.based(out, b, 0)) else out
drawn_member(b, e, out, same, based) =>
  if same >= 0 then (if e.kind == `declared && members.nth(out, same).kind != `declared then out else members.instead(out, same, members.with_symbols(e, members.joined(members.nth(out, same).symbols, e.symbols, 0))))
  else if based < 0 then members.put_named(out, b, members.with_symbols(e, e.symbols))
  else members.beside(out, b, members.with_symbols(e, e.symbols))
// What the spec writes. A base name that nothing drawn has introduces a member, under this type's symbol.
// One that drawn members have defines them, and combines them where they are several: one member under all
// their symbols, in the place of the first. A function defines a method, or a member asked for as `Function`
// or as a signature; a type defines a field of that type, or a member asked for that the type conforms to.
// An override conforms to what it overrides: a
// method's signature to the signature of the method drawn, and a field's type to the type of the field drawn.
// A signature in the spec asks for a method and defines none: the type is then abstract.
own_members(spec, from, i, out) => if i == count(spec) then out else own_members(spec, from, i + 1, own_in(key(spec, i), spec[i], from, out))
own_in(name, e, from, out) =>
  if is_marker(e) then members.put_named(out, name, members.private_of(kind(e.private) != `function, [members.member_symbol(from, name)]))
  else if members.based(out, name, 0) < 0 then members.put_named(out, name, if kind(e) == `function then types.method_of(from, name, e) else if is_signature(e) then members.declared_of(e, [members.member_symbol(from, name)]) else members.field_of(e, [members.member_symbol(from, name)]))
  else members.combined(out, name, own_over(name, e, out, 0, []), 0, members.empty, false)
// The record the spec's entry makes of the drawn members of its base name; it refuses where one does not allow it.
own_over(name, e, out, i, symbols) =>
  if i == members.size(out) then (if kind(e) == `function then members.method_of(e, symbols, true) else if is_signature(e) then members.declared_of(e, symbols) else members.field_of(e, symbols))
  else if members.base_of(out, i) != name then own_over(name, e, out, i + 1, symbols)
  else if allowed(name, e, members.nth(out, i)) then own_over(name, e, out, i + 1, members.joined(symbols, members.nth(out, i).symbols, 0))
  else refuse("no")
allowed(name, e, drawn) =>
  if drawn.kind == `declared && kind(e) == `function then (
    if drawn.type.name == "Function" then true
    else if !is_signature(drawn.type) then refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ introducer(drawn.symbols[0]) ++ " and written as a function")
    else if signature_fits(type_of(e), drawn.type, 1) then true
    else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ introducer(drawn.symbols[0]) ++ " and written as " ++ signature_text(type_of(e))))
  else if drawn.kind == `declared then (if (if is_signature(e) && is_signature(drawn.type) then signature_fits(e, drawn.type, 1) else fits(e, drawn.type)) then true else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ introducer(drawn.symbols[0]) ++ " and written as " ++ e.name))
  else if (drawn.kind == `field) != (kind(e) != `function) then refuse(spelling(name) ++ " is a field and a method of one type")
  else if kind(e) == `function then (
    if !is_signature(type_of(drawn.f)) || signature_fits(type_of(e), type_of(drawn.f), 1) then true
    else refuse(spelling(name) ++ " of " ++ introducer(drawn.symbols[0]) ++ " is " ++ signature_text(type_of(drawn.f)) ++ " and is written as " ++ signature_text(type_of(e))))
  else if fits(e, drawn.type) then true
  else refuse("Type.define draws the field " ++ spelling(name) ++ " as " ++ drawn.type.name ++ " and as " ++ e.name)
// The four methods written in. One written under a base name a drawn method has is that member too, under its symbols.
// A type that holds a member asked for and not defined is abstract: it makes no value, and its `new` says why.
with_records(spec, from, ms) => kept_or(spec, from, `shown, kept_or(spec, from, `eq, written_in(`invert, from, with_new(from, ms, undefined_at(ms, 0)))))
with_new(from, ms, i) => if i < 0 then written_in(`new, from, ms) else written_over(`new, from, ms, members.named(ms, `new, 0), no_new(members.base_of(ms, i)))
no_new(base) => types.with_rest((t, args) => refuse(t.name ++ " holds " ++ spelling(base) ++ " asked for and not defined"), 1)
kept_or(spec, from, name, ms) => if has_key(spec, name, 0) && kind(get(spec, name)) == `function then ms else written_in(name, from, ms)
written_in(name, from, ms) => written_over(name, from, ms, members.named(ms, name, 0), get(record_methods, name))
written_over(name, from, ms, was, f) =>
  if count(was) > 0 && was.kind == `field then refuse(spelling(name) ++ " is a field and a method of one type")
  else members.put_named(ms, name, members.method_of(f, members.joined([members.member_symbol(from, name)], if count(was) > 0 && was.kind != `computed then was.symbols else [], 0), false))
record_methods = {
  new: types.with_rest((t, args) => made(t, args), 1),
  invert: v => typed(values_of(v, 0, []), Array),
  eq: (a, b) => truth(type_of(b).name == type_of(a).name && each_equal(a, b, 0)),
  shown: a => typed(type_of(a).name ++ "(" ++ shown_each(a, 0, "") ++ (if has_hidden_field(type_of(a).members, 0) then (if count(a) == 0 then "…" else ", …") else "") ++ ")", String)}
// The fields are the members of the kind field, in their order.
made(t, args) =>
  if count(args) != fields_count(t.members, 0, 0) then refuse(t.name ++ " takes " ++ shown(typed(fields_count(t.members, 0, 0), Int)) ++ " argument(s), and " ++ shown(typed(count(args), Int)) ++ " are written")
  else typed(entries_of(t.members, args, 0, 0, {}), t)
fields_count(ms, i, n) => if i == members.size(ms) then n else fields_count(ms, i + 1, if members.nth(ms, i).kind == `field then n + 1 else n)
entries_of(ms, args, i, k, out) =>
  if i == members.size(ms) then out
  else if members.nth(ms, i).kind != `field then entries_of(ms, args, i + 1, if is_a_field(members.nth(ms, i)) then k + 1 else k, out)
  else entries_of(ms, args, i + 1, k + 1, put(out, members.entry(ms, i), then(claim(conforms(args[k], members.nth(ms, i).type)), args[k])))
values_of(v, i, out) => if i == count(v) then out else values_of(v, i + 1, put(out, [], v[i]))
each_equal(a, b, i) => i == count(a) || equal(a[i], b[i]) && each_equal(a, b, i + 1)
shown_each(a, i, out) => if i == count(a) then out else shown_each(a, i + 1, out ++ (if i == 0 then "" else ", ") ++ shown(a[i]))
// The binding form hands a type its name: `Point = Type.define(…)` names the type `Point`.
// A member the type introduced under its first name has its symbol under the new one.
export type_named(name, t) => if has_type(t, Type) then put(put(t, `name, spelling(name)), `members, renamed(t.members, t.name, spelling(name))) else t
renamed(ms, old, new) => members.respelled(ms, b => members.member_symbol(old, b), b => members.member_symbol(new, b), 0, ms)

// `Interface.define(spec, ...interfaces)`: an interface. It is a type whose members are asked for and not
// defined: each entry of the spec is a name and the type asked. A function in the spec asks for its signature;
// its body is not read. A type conforms to it by drawing it and
// defining each member: `v instanceof I` holds where the type of `v`
// holds each member of `I` from where `I` has it. `~I` asks for the names and their types and not for the drawing.
export interface_define = types.with_rest((spec, bundles) => interface_defined(spec, bundles), 1)
interface_defined(spec, bundles) =>
  if !has_type(spec, Object) then refuse("the spec of Interface.define is no Object")
  else if !each_an_interface(bundles, 0) then refuse("an interface draws interfaces only")
  else if !each_a_member(spec, 0) then refuse("an entry of the spec of Interface.define is no type and no function")
  else interface_of(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles)
interface_of(name, spec, bundles) => asked_for(name, asked_members(spec, name, 0, drawn_members(bundles, 0, members.empty)))
asked_for(name, ms) => if members.size(ms) < 0 then refuse("no members") else {name: name, members: ms}
each_an_interface(items, i) => i == count(items) || has_type(items[i], Type) && is_interface(items[i]) && each_an_interface(items, i + 1)
// An interface is known by its members: each is asked for, and none is defined.
is_interface(t) => each_declared(t.members, 0)
each_declared(ms, i) => i == members.size(ms) || members.nth(ms, i).kind == `declared && each_declared(ms, i + 1)
// What the spec of an interface asks. A base name an interface drawn asks already is that member, asked again.
asked_members(spec, from, i, out) => if i == count(spec) then out else asked_members(spec, from, i + 1, asked_in(key(spec, i), spec[i], from, out))
// A private member in the spec of an interface asks nothing of a type that draws it.
asked_in(name, e, from, out) => if is_marker(e) then out else asked_as(name, if kind(e) == `function then conformance.asked_of(e) else e, from, out)
asked_as(name, t, from, out) =>
  if members.based(out, name, 0) < 0 then members.put_named(out, name, members.declared_of(t, [members.member_symbol(from, name)]))
  else members.combined(out, name, members.declared_of(t, members.symbols_of(out, name, 0, [])), 0, members.empty, false)

// `Function.of([Int, Int], Bool)`: the signature of a function of two `Int`s that gives a `Bool`, with no body.
// A call, not a notation.
export signature_of = (params, returns) =>
  if !types.is_array(type_of(params)) then refuse("the parameters of Function.of are no Array")
  else if !each_a_type(params, 0) then refuse("a parameter of Function.of is no type")
  else if !has_type(returns, Type) then refuse("what Function.of returns is no type")
  else conformance.signature(params, returns)

// `Array[Int]`: the type `Array` gives when it is applied to a type.
// It is named by what it is applied to, so two uses give
// one type. It holds the members of `Array`, under the symbols `Array` has them, and one constraint: each
// element conforms to the type. `Array[Any]` is `Array`.
export applied_array = (g, t) =>
  if !has_type(t, Type) then refuse("what Array is applied to is no type")
  else if t.name == "Any" then Array
  else array_of("Array[" ++ t.name ++ "]", t)
array_of(name, t) => {name: name, members: with_constraint(Array.members, members.constraint_of(v => each_conforms(v, t, 0), [members.member_symbol(name, `constraint)])), generic: "Array", args: [t]}
each_conforms(v, t, i) => i == count(v) || conforms(v[i], t) && each_conforms(v, t, i + 1)

// `Type.generic(T => spec)`: a generic type of a program's own.
// It is a function that gives a type for a type, and the binding names it. `Box[Int]` applies it: the
// function is handed `Int` and gives a spec, as `Type.define` takes one, or a type. The type made is named
// `Box[Int]`, so two uses give one type. Its member symbols are spelled from the generic type's name, `Box::item`,
// so every type it gives holds the same symbols, and conformance between two of them is conformance of their
// members. It says `generic`, the name, and `args`, what it was applied to.
export generic = f =>
  if kind(f) != `function then refuse("what Type.generic is handed is no function")
  else {name: "(generic)", members: members.empty, at: (g, arg) => applied_generic(g.name, f, arg)}
applied_generic(gname, f, arg) =>
  if !has_type(arg, Type) then refuse("what " ++ gname ++ " is applied to is no type")
  else applied_as(gname, gname ++ "[" ++ arg.name ++ "]", arg, types.called(f, [arg]))
applied_as(gname, name, arg, made) =>
  if has_type(made, Object) then (if each_a_member(made, 0) then marked(gname, name, arg, named_by(gname, made, [])) else refuse("an entry of the spec of " ++ gname ++ " is no type and no function"))
  else if has_type(made, Type) then marked(gname, name, arg, made)
  else refuse("the function of " ++ gname ++ " gives no spec and no type")
marked(gname, name, arg, t) => marked_as(gname, name, arg, t, if t.name == gname then t.members else renamed(t.members, t.name, gname))
marked_as(gname, name, arg, t, ms) => if says_values(t) then {name: name, members: ms, values: t.values, generic: gname, args: [arg]} else {name: name, members: ms, generic: gname, args: [arg]}
