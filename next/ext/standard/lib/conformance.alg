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
// Whether a value is of a type. A loose type asks for its methods by name and not for the type itself.
export conforms(v, t) => truth(fits(type_of(v), t))
// A type of two entries, its name and its members, is conformed to by name. Only a loose type and an interface hold more.
export fits(vt, t) => if count(t) == 2 then vt.name == t.name else fits_more(vt, t)
fits_more(vt, t) =>
  if has_key(t, `loose, 0) then has_each(vt.members, t.members, 0)
  else if has_key(t, `interface, 0) then holds_each(vt.members, t.members, 0)
  else vt.name == t.name
// A loose type asks for each name and its type (ruled 2026-12-06, section 8.2, for now): a method's type is
// `Function`, a field's is its own, and a computed member has none written, so its name is enough. The type
// asked is conformed to as it is written: an interface by drawing it, a loose one by names and types again.
has_each(have, asked, i) => i == count(asked) || has_key(have, key(asked, i), 0) && of_one_type(get(have, key(asked, i)), asked[i]) && has_each(have, asked, i + 1)
of_one_type(e, a) => e.kind == `computed || a.kind == `computed || fits(type_in(e), type_in(a))
type_in(e) => if e.kind == `method then Function else e.type
// An interface asks that each member is held from where the interface has it.
holds_each(have, asked, i) => i == count(asked) || has_key(have, key(asked, i), 0) && get(have, key(asked, i)).kind != `computed && get(have, key(asked, i)).from == asked[i].from && holds_each(have, asked, i + 1)
// A loose type: the type asked by its names and their types.
export loose(t) => {name: "~" ++ t.name, members: t.members, loose: true}
