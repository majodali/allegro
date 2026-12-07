// A type a program defines, and an interface (docs/records/book-pass/type-define.md).
//
// Whose: the kernel stream (lane R). A module of its own by the maintainer's ruling of 2026-12-07
// (docs/records/book-pass/type-define.md section 8.5): a module is as small as it can be with no
// dependency that goes round. Moved out of next/ext/standard/lib/standard.alg with nothing changed.
import conformance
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
shown = methods.shown
equal = methods.equal
open_brace = bits.slice(123, 56, 8)
close_brace = bits.slice(125, 56, 8)
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))

// `Type.define(spec, ...bundles)`: a type. It holds its name and one collection of members, each a record
// that says its kind (ruled 2026-12-07, sections 8.3 and 8.4; the kinds are listed in
// next/ext/standard/lib/types.alg). A type in the spec is a field and a function is a method this type
// defines. Four methods are written in: `new`, which `Point(3, 4)` asks; `invert`, which the pattern
// `Point(a, b)` asks; `eq` and `shown`, where the spec writes none.
// A type is named by the binding that holds its definition (`type_named`), and by its spec where none does.
export define = types.with_rest((spec, bundles) => defined(spec, bundles), 1)
defined(spec, bundles) =>
  if !has_type(spec, Object) then refuse("the spec of Type.define is no Object")
  else if !each_a_type(bundles, 0) then refuse("a bundle of Type.define is no type")
  else if !each_a_member(spec, 0) then refuse("an entry of the spec of Type.define is no type and no function")
  else named_by(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles)
named_by(name, spec, bundles) => built(name, with_records(spec, name, own_members(spec, name, 0, drawn_members(bundles, 0, {}))))
// The members are counted first: an argument is worked out only where it is read, and a refusal among them
// must not wait for the first value made.
built(name, members) =>
  if undefined_at(members, 0) >= 0 then refuse("Type.define draws " ++ spelling(key(members, undefined_at(members, 0))) ++ " from " ++ members[undefined_at(members, 0)].from ++ " and does not define it")
  else {name: name, members: members}
undefined_at(ms, i) => if i == count(ms) then -1 else if ms[i].kind == `declared then i else undefined_at(ms, i + 1)
each_a_type(items, i) => i == count(items) || has_type(items[i], Type) && each_a_type(items, i + 1)
each_a_member(spec, i) => i == count(spec) || (kind(spec[i]) == `function || has_type(spec[i], Type)) && each_a_member(spec, i + 1)
spec_text(spec, i, out) => if i == count(spec) then out else spec_text(spec, i + 1, out ++ (if i == 0 then "" else ", ") ++ spelling(key(spec, i)) ++ ": " ++ (if kind(spec[i]) == `function then "Function" else spec[i].name))
// Drawing a bundle copies its members in (ruled 2026-12-06, section 8.1), bundle by bundle in the order written,
// and then the spec's own. So the fields of a type drawn come before the spec's.
//   A field drawn twice, or drawn and written, is one field where its type is one type, and a refusal otherwise.
//   A method keeps its `from`, the name of the type that defines it: a function cannot be compared with a
//   function, so `from` and the member's name say which definition it is. One name from two types refuses.
//   A method that is not given and a computed member are not drawn.
//   A name is one member: a field and a method under one name refuse.
drawn_members(bundles, i, out) => if i == count(bundles) then out else drawn_members(bundles, i + 1, members_in(bundles[i].members, 0, out))
members_in(ms, i, out) => if i == count(ms) then out else members_in(ms, i + 1, drawn_in(key(ms, i), ms[i], out))
drawn_in(name, e, out) =>
  if e.kind == `field || e.kind == `declared || e.kind == `method && e.given then drawn_member(name, e, out)
  else out
// One name drawn twice is one member where both are from one type, and a refusal otherwise.
drawn_member(name, e, out) =>
  if !has_key(out, name, 0) then put(out, name, e)
  else if get(out, name).from == e.from then out
  else refuse("Type.define draws " ++ spelling(name) ++ " from " ++ get(out, name).from ++ " and from " ++ e.from)
// What the spec writes is from this type. Under a name it draws, a function takes a drawn method's place and
// keeps its `from`; a field must be the field drawn, of the same type; and either defines a member that an
// interface asks for, where it is of the type asked: a function where `Function` is asked.
own_members(spec, from, i, out) => if i == count(spec) then out else own_members(spec, from, i + 1, own_in(key(spec, i), spec[i], from, out))
own_in(name, e, from, out) =>
  if !has_key(out, name, 0) then put(out, name, if kind(e) == `function then types.method_of(from, e) else {kind: `field, type: e, from: from})
  else own_over(name, e, get(out, name), out)
own_over(name, e, drawn, out) =>
  if drawn.kind == `declared && kind(e) == `function then (if drawn.type.name == "Function" then put(out, name, types.method_of(drawn.from, e)) else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ drawn.from ++ " and written as a function"))
  else if drawn.kind == `declared then (if fits(e, drawn.type) then put(out, name, {kind: `field, type: e, from: drawn.from}) else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ drawn.from ++ " and written as " ++ e.name))
  else if (drawn.kind == `field) != (kind(e) != `function) then refuse(spelling(name) ++ " is a field and a method of one type")
  else if kind(e) == `function then put(out, name, types.method_of(drawn.from, e))
  else if drawn.type.name == e.name then out
  else refuse("Type.define draws the field " ++ spelling(name) ++ " as " ++ drawn.type.name ++ " and as " ++ e.name)
with_records(spec, from, members) => kept_or(spec, from, `shown, kept_or(spec, from, `eq, written_in(`invert, from, written_in(`new, from, members))))
kept_or(spec, from, name, members) => if has_key(spec, name, 0) && kind(get(spec, name)) == `function then members else written_in(name, from, members)
written_in(name, from, members) => if has_key(members, name, 0) && get(members, name).kind == `field then refuse(spelling(name) ++ " is a field and a method of one type") else put(members, name, {kind: `method, f: get(record_methods, name), from: from, given: false})
record_methods = {
  new: types.with_rest((t, args) => made(t, args), 1),
  invert: v => typed(values_of(v, 0, []), Array),
  eq: (a, b) => truth(type_of(b).name == type_of(a).name && each_equal(a, b, 0)),
  shown: a => typed(type_of(a).name ++ "(" ++ shown_each(a, 0, "") ++ ")", String)}
// The fields are the members of the kind field, in their order.
made(t, args) =>
  if count(args) != fields_count(t.members, 0, 0) then refuse(t.name ++ " takes " ++ shown(typed(fields_count(t.members, 0, 0), Int)) ++ " argument(s), and " ++ shown(typed(count(args), Int)) ++ " are written")
  else typed(entries_of(t.members, args, 0, 0, {}), t)
fields_count(ms, i, n) => if i == count(ms) then n else fields_count(ms, i + 1, if ms[i].kind == `field then n + 1 else n)
entries_of(ms, args, i, k, out) =>
  if i == count(ms) then out
  else if ms[i].kind != `field then entries_of(ms, args, i + 1, k, out)
  else entries_of(ms, args, i + 1, k + 1, put(out, key(ms, i), then(claim(conforms(args[k], ms[i].type)), args[k])))
values_of(v, i, out) => if i == count(v) then out else values_of(v, i + 1, put(out, [], v[i]))
each_equal(a, b, i) => i == count(a) || equal(a[i], b[i]) && each_equal(a, b, i + 1)
shown_each(a, i, out) => if i == count(a) then out else shown_each(a, i + 1, out ++ (if i == 0 then "" else ", ") ++ shown(a[i]))
// The binding form hands a type its name: `Point = Type.define(…)` names the type `Point`.
// A method that was from the type under its first name is then from it under the new one.
export type_named(name, t) => if has_type(t, Type) then put(put(t, `name, spelling(name)), `members, renamed(t.members, t.name, spelling(name), 0, t.members)) else t
renamed(ms, old, new, i, out) => if i == count(ms) then out else renamed(ms, old, new, i + 1, if ms[i].kind != `computed && ms[i].from == old then put(out, key(ms, i), put(ms[i], `from, new)) else out)

// `Interface.define(spec, ...interfaces)`: an interface. It is a type whose members are asked for and not
// defined: each entry of the spec is a name and the type asked. A type conforms to it by drawing it and
// defining each member (ruled 2026-12-06, sections 8.1 and 8.2): `v instanceof I` holds where the type of `v`
// holds each member of `I` from where `I` has it. `~I` asks for the names and their types and not for the drawing.
export interface_define = types.with_rest((spec, bundles) => interface_defined(spec, bundles), 1)
interface_defined(spec, bundles) =>
  if !has_type(spec, Object) then refuse("the spec of Interface.define is no Object")
  else if !each_an_interface(bundles, 0) then refuse("an interface draws interfaces only")
  else if !each_a_type(spec, 0) then refuse("an entry of the spec of Interface.define is no type")
  else interface_of(open_brace ++ spec_text(spec, 0, "") ++ close_brace, spec, bundles)
interface_of(name, spec, bundles) => asked_for(name, asked_members(spec, name, 0, drawn_members(bundles, 0, {})))
asked_for(name, members) => if count(members) < 0 then refuse("no members") else {name: name, members: members, interface: true}
each_an_interface(items, i) => i == count(items) || has_type(items[i], Type) && is_interface(items[i]) && each_an_interface(items, i + 1)
is_interface(t) => count(t) > 2 && has_key(t, `interface, 0)
asked_members(spec, from, i, out) => if i == count(spec) then out else asked_members(spec, from, i + 1, drawn_member(key(spec, i), {kind: `declared, type: spec[i], from: from}, out))
