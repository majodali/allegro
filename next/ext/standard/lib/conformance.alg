// Conformance: whether a value is of a type.
//
// Whose: the kernel stream (lane R). A module of its own by the maintainer's ruling of 2026-12-07
// (docs/records/book-pass/type-define.md section 8.5): a module is as small as it can be with no
// dependency that goes round. Moved out of next/ext/standard/lib/standard.alg with nothing changed.
import types

type_of = types.type_of
truth = types.truth
Function = types.Function
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
// Whether a value is of a type (ruled 2026-12-07, docs/records/book-pass/types-and-conformance.md section 8).
// One rule for every sort of type: the two have one name, or the type asked holds at least one member that
// can be drawn and the value's type holds a member under each symbol of each. The name is asked first: a
// type holds its own members. A loose type asks for names and types and reads no symbol.
export conforms(v, t) => truth(fits(type_of(v), t))
export fits(vt, t) =>
  if vt.name == t.name then true
  else if count(t) > 2 && has_key(t, `loose, 0) then has_each(vt.members, t.members, 0)
  else same_values(vt, t) && holds_each(vt.members, t.members, 0, false)
// The kind of value: a type whose values are not structures says so in `values`, and both say the same or neither says.
same_values(vt, t) => if says_values(t) then says_values(vt) && vt.values == t.values else !says_values(vt)
says_values(t) => count(t) > 2 && has_key(t, `values, 0)
// `any` is whether a member that can be drawn was met.
holds_each(have, asked, i, any) =>
  if i == count(asked) then any
  else if !drawable(asked[i]) then holds_each(have, asked, i + 1, any)
  else holds_all(have, asked[i].symbols, 0) && holds_each(have, asked, i + 1, true)
drawable(e) => e.kind == `field || e.kind == `declared || e.kind == `method && e.given
holds_all(have, symbols, i) => i == count(symbols) || held(have, symbols[i], 0) && holds_all(have, symbols, i + 1)
held(have, s, i) => i < count(have) && (have[i].kind != `computed && among(s, have[i].symbols, 0) || held(have, s, i + 1))
among(s, list, i) => i < count(list) && (list[i] == s || among(s, list, i + 1))
// A loose type asks for each name and its type (ruled 2026-12-06, section 8.2, for now): a method's type is
// `Function`, a field's is its own, and a computed member has none written, so its name is enough. The type
// asked is conformed to as it is written: an interface by drawing it, a loose one by names and types again.
has_each(have, asked, i) => i == count(asked) || has_key(have, key(asked, i), 0) && of_one_type(get(have, key(asked, i)), asked[i]) && has_each(have, asked, i + 1)
of_one_type(e, a) => e.kind == `computed || a.kind == `computed || fits(type_in(e), type_in(a))
type_in(e) => if e.kind == `method then Function else e.type
// A loose type: the type asked by its names and their types.
export loose(t) => {name: "~" ++ t.name, members: t.members, loose: true}
