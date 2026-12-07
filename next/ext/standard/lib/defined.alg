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
  if undefined_at(members, 0) >= 0 then refuse("Type.define draws " ++ spelling(base_at(members, undefined_at(members, 0))) ++ " from " ++ introducer(members[undefined_at(members, 0)].symbols[0]) ++ " and does not define it")
  else {name: name, members: members}
undefined_at(ms, i) => if i == count(ms) then -1 else if ms[i].kind == `declared then i else undefined_at(ms, i + 1)
// The name of the type that introduced a member, from its symbol: a refusal names it.
introducer(s) => bits.slice(spelling(s), 0, text.until(spelling(s), 0, "::") * 8)
each_a_type(items, i) => i == count(items) || has_type(items[i], Type) && each_a_type(items, i + 1)
each_a_member(spec, i) => i == count(spec) || (kind(spec[i]) == `function || has_type(spec[i], Type)) && each_a_member(spec, i + 1)
spec_text(spec, i, out) => if i == count(spec) then out else spec_text(spec, i + 1, out ++ (if i == 0 then "" else ", ") ++ spelling(key(spec, i)) ++ ": " ++ (if kind(spec[i]) == `function then "Function" else spec[i].name))
// Drawing a bundle copies its members in (ruled 2026-12-06, type-define.md section 8.1), bundle by bundle in
// the order written, and then the spec's own. So the fields of a type drawn come before the spec's. By the
// rulings of 2026-12-07 (docs/records/book-pass/types-and-conformance.md sections 5, 6 and 9):
//   A member is named by its symbols. Drawn twice under one symbol it is one member, and the one drawn last
//   stands; a member asked for does not take the place of one defined.
//   Two members of one base name and no symbol in common are held apart: each under its own member symbol,
//   saying its base name in `base`.
//   A method that is not given and a computed member are not drawn.
drawn_members(bundles, i, out) => if i == count(bundles) then out else drawn_members(bundles, i + 1, members_in(bundles[i].members, 0, out))
members_in(ms, i, out) => if i == count(ms) then out else members_in(ms, i + 1, drawn_in(base_at(ms, i), ms[i], out))
drawn_in(b, e, out) =>
  if e.kind == `field || e.kind == `declared || e.kind == `method && e.given then drawn_member(b, e, out, same_at(out, e.symbols, 0), based_at(out, b, 0))
  else out
drawn_member(b, e, out, same, based) =>
  if same >= 0 then (if e.kind == `declared && out[same].kind != `declared then out else put(out, key(out, same), as_held(out[same], with_symbols(e, joined(out[same].symbols, e.symbols, 0)), b)))
  else if based < 0 then put(out, b, plain(e, e.symbols))
  else put(set_apart(out, b, 0, {}), e.symbols[0], apart(e, b))
// The base name of a member: its key, or what it says where it is held apart.
base_at(ms, i) => if is_apart(ms[i]) then ms[i].base else key(ms, i)
is_apart(e) => has_key(e, `base, 0)
// The place of a member that has one of the symbols, and of the first member of a base name; -1 where none.
same_at(ms, symbols, i) => if i == count(ms) then -1 else if ms[i].kind != `computed && shares(symbols, ms[i].symbols, 0) then i else same_at(ms, symbols, i + 1)
based_at(ms, b, i) => if i == count(ms) then -1 else if base_at(ms, i) == b then i else based_at(ms, b, i + 1)
shares(a, b, i) => i < count(a) && (among(a[i], b, 0) || shares(a, b, i + 1))
among(s, list, i) => i < count(list) && (list[i] == s || among(s, list, i + 1))
joined(a, b, i) => if i == count(b) then a else joined(if among(b[i], a, 0) then a else put(a, [], b[i]), b, i + 1)
// A member's record written anew: under its base name, or held apart.
plain(e, symbols) =>
  if e.kind == `method then {kind: `method, f: e.f, symbols: symbols, given: e.given}
  else {kind: e.kind, type: e.type, symbols: symbols}
with_symbols(e, symbols) => plain(e, symbols)
apart(e, b) => put(plain(e, e.symbols), `base, b)
as_held(was, e, b) => if is_apart(was) then put(e, `base, b) else e
// The members with each one under a base name held apart instead, in the places they had.
set_apart(ms, b, i, out) =>
  if i == count(ms) then out
  else if key(ms, i) == b then set_apart(ms, b, i + 1, put(out, ms[i].symbols[0], apart(ms[i], b)))
  else set_apart(ms, b, i + 1, put(out, key(ms, i), ms[i]))
// What the spec writes. A base name that nothing drawn has introduces a member, under this type's symbol.
// One that drawn members have defines them, and combines them where they are several: one member under all
// their symbols, in the place of the first. A function defines a method, or a member asked for as `Function`;
// a type defines a field of that type, or a member asked for that the type conforms to.
own_members(spec, from, i, out) => if i == count(spec) then out else own_members(spec, from, i + 1, own_in(key(spec, i), spec[i], from, out))
own_in(name, e, from, out) =>
  if based_at(out, name, 0) < 0 then put(out, name, if kind(e) == `function then types.method_of(from, name, e) else {kind: `field, type: e, symbols: [types.member_symbol(from, name)]})
  else combined(out, name, own_over(name, e, out, 0, []), 0, {}, false)
// The record the spec's entry makes of the drawn members of its base name; it refuses where one does not allow it.
own_over(name, e, out, i, symbols) =>
  if i == count(out) then (if kind(e) == `function then {kind: `method, f: e, symbols: symbols, given: true} else {kind: `field, type: e, symbols: symbols})
  else if base_at(out, i) != name then own_over(name, e, out, i + 1, symbols)
  else if allowed(name, e, out[i]) then own_over(name, e, out, i + 1, joined(symbols, out[i].symbols, 0))
  else refuse("no")
allowed(name, e, drawn) =>
  if drawn.kind == `declared && kind(e) == `function then (if drawn.type.name == "Function" then true else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ introducer(drawn.symbols[0]) ++ " and written as a function"))
  else if drawn.kind == `declared then (if fits(e, drawn.type) then true else refuse(spelling(name) ++ " is asked for as " ++ drawn.type.name ++ " by " ++ introducer(drawn.symbols[0]) ++ " and written as " ++ e.name))
  else if (drawn.kind == `field) != (kind(e) != `function) then refuse(spelling(name) ++ " is a field and a method of one type")
  else if kind(e) == `function then true
  else if drawn.type.name == e.name then true
  else refuse("Type.define draws the field " ++ spelling(name) ++ " as " ++ drawn.type.name ++ " and as " ++ e.name)
// The members with one record in the place of the first member of a base name, and the others of it gone.
combined(ms, name, record, i, out, done) =>
  if i == count(ms) then out
  else if base_at(ms, i) != name then combined(ms, name, record, i + 1, put(out, key(ms, i), ms[i]), done)
  else if done then combined(ms, name, record, i + 1, out, true)
  else combined(ms, name, record, i + 1, put(out, name, record), true)
// The four methods written in. One written under a base name a drawn method has is that member too, under its symbols.
with_records(spec, from, members) => kept_or(spec, from, `shown, kept_or(spec, from, `eq, written_in(`invert, from, written_in(`new, from, members))))
kept_or(spec, from, name, members) => if has_key(spec, name, 0) && kind(get(spec, name)) == `function then members else written_in(name, from, members)
written_in(name, from, members) => if has_key(members, name, 0) && get(members, name).kind == `field then refuse(spelling(name) ++ " is a field and a method of one type") else put(members, name, {kind: `method, f: get(record_methods, name), symbols: joined([types.member_symbol(from, name)], if has_key(members, name, 0) then get(members, name).symbols else [], 0), given: false})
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
// A member the type introduced under its first name has its symbol under the new one.
export type_named(name, t) => if has_type(t, Type) then put(put(t, `name, spelling(name)), `members, renamed(t.members, t.name, spelling(name), 0, t.members)) else t
renamed(ms, old, new, i, out) => if i == count(ms) then out else renamed(ms, old, new, i + 1, if ms[i].kind != `computed then put(out, key(ms, i), put(ms[i], `symbols, respelled(ms[i].symbols, types.member_symbol(old, base_at(ms, i)), types.member_symbol(new, base_at(ms, i)), 0, []))) else out)
respelled(symbols, was, now, i, out) => if i == count(symbols) then out else respelled(symbols, was, now, i + 1, put(out, [], if symbols[i] == was then now else symbols[i]))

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
// What the spec of an interface asks. A base name an interface drawn asks already is that member, asked again.
asked_members(spec, from, i, out) => if i == count(spec) then out else asked_members(spec, from, i + 1, asked_in(key(spec, i), spec[i], from, out))
asked_in(name, t, from, out) =>
  if based_at(out, name, 0) < 0 then put(out, name, {kind: `declared, type: t, symbols: [types.member_symbol(from, name)]})
  else combined(out, name, {kind: `declared, type: t, symbols: asked_symbols(name, out, 0, [])}, 0, {}, false)
asked_symbols(name, out, i, symbols) => if i == count(out) then symbols else asked_symbols(name, out, i + 1, if base_at(out, i) == name then joined(symbols, out[i].symbols, 0) else symbols)
