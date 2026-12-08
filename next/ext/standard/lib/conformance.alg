// Conformance: whether a value is of a type.
//
// Whose: the kernel stream (lane R). A module of its own by the maintainer's ruling of 2026-12-07
// (docs/records/book-pass/type-define.md section 8.5): a module is as small as it can be with no
// dependency that goes round. Moved out of next/ext/standard/lib/standard.alg with nothing changed.
import members
import types

type_of = types.type_of
truth = types.truth
Function = types.Function
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
// Whether a value is of a type (ruled 2026-12-07, docs/records/book-pass/types-and-conformance.md section 8).
// One rule for every sort of type: the two have one name, or the type asked holds at least one member that
// can be drawn and the value's type holds a member under each symbol of each. The name is asked first: a
// type holds its own members. A loose type asks for names and types and reads no symbol.
// A constraint of the type asked that the value's type holds under its symbol is known to hold; any other is
// handed the value (section 8, clause 3). Type to type there is no value, and each must be held.
// Two types of arrays hold the members of `Array` under the same symbols (generic-types.md section 3), and
// differ in what they are applied to. So no member is searched: the two types applied to are compared, and
// where the value's type says nothing of its elements each element is asked (measured, section 12 there).
export conforms(v, t) => truth(fits_value(v, type_of(v), t))
fits_value(v, vt, t) =>
  if vt.name == t.name then true
  else if types.is_array(t) && types.is_array(vt) then t.name == "Array" || vt.name != "Array" && fits(vt.args[0], t.args[0]) || each_fits(v, t.args[0], 0)
  else if count(t) > 2 && has_key(t, `loose, 0) then has_each(vt.members, t.members, 0)
  else if is_signature(t) then signature_fits(vt, t, 0)
  else same_values(vt, t) && holds_each(vt.members, t.members, 0, false) && constraints_hold(v, vt.members, t.members, 0)
export fits(vt, t) =>
  if vt.name == t.name then true
  else if types.is_array(t) && types.is_array(vt) then t.name == "Array" || vt.name != "Array" && fits(vt.args[0], t.args[0])
  else if count(t) > 2 && has_key(t, `loose, 0) then has_each(vt.members, t.members, 0)
  else if is_signature(t) then signature_fits(vt, t, 0)
  else same_values(vt, t) && holds_each(vt.members, t.members, 0, false) && constraints_held(vt.members, t.members, 0)
each_fits(v, t, i) => i == count(v) || fits_value(v[i], type_of(v[i]), t) && each_fits(v, t, i + 1)
constraints_hold(v, have, asked, i) =>
  if i == members.size(asked) then true
  else if members.nth(asked, i).kind != `constraint then constraints_hold(v, have, asked, i + 1)
  else (members.under(have, members.nth(asked, i).symbols[0], 0) >= 0 || each_held(have, members.nth(asked, i)) || apply(members.nth(asked, i).f, [v])) && constraints_hold(v, have, asked, i + 1)
constraints_held(have, asked, i) =>
  i == members.size(asked) || (members.nth(asked, i).kind != `constraint || members.under(have, members.nth(asked, i).symbols[0], 0) >= 0 || each_held(have, members.nth(asked, i))) && constraints_held(have, asked, i + 1)
// A constraint that each element conforms to a type is held where the value's type holds one whose type
// conforms to it: an `Array[PositiveInt]` is an `Array[Int]` (generic-types.md section 4).
each_held(have, a) => members.is_each(a) && each_in(have, a.each, 0)
each_in(have, t, i) => i < members.size(have) && (members.is_each(members.nth(have, i)) && fits(members.nth(have, i).each, t) || each_in(have, t, i + 1))
// The kind of value: a type whose values are not structures says so in `values`, and both say the same or neither says.
same_values(vt, t) => if says_values(t) then says_values(vt) && vt.values == t.values else !says_values(vt)
says_values(t) => count(t) == 3 && key(t, 2) == `values
// `any` is whether a member that can be drawn was met.
holds_each(have, asked, i, any) =>
  if i == members.size(asked) then any
  else if !members.drawable(members.nth(asked, i)) || members.nth(asked, i).kind == `constraint then holds_each(have, asked, i + 1, any)
  else holds_all(have, members.nth(asked, i), 0) && holds_each(have, asked, i + 1, true)
// The member held under each symbol of the one asked agrees with it: a field's type conforms to the type
// asked, and a method's signature to the signature asked (section 7 of the same record).
holds_all(have, a, i) => i == count(a.symbols) || held(have, a, members.under(have, a.symbols[i], 0)) && holds_all(have, a, i + 1)
held(have, a, at) => at >= 0 && agreeing(type_in(members.nth(have, at)), type_in(a), members.nth(have, at).kind != `field)
// A loose type asks for each name and its type (ruled 2026-12-06, type-define.md section 8.2, for now): a
// method's type is its function's, a field's is its own, and a computed member has none written, so its name is
// enough. The type asked is conformed to as it is written: an interface by drawing it, a loose one by names
// and types again.
has_each(have, asked, i) => i == members.size(asked) || has_one(members.named(have, members.base_of(asked, i), 0), members.nth(asked, i)) && has_each(have, asked, i + 1)
has_one(e, a) => count(e) > 0 && of_one_type(e, a)
of_one_type(e, a) => e.kind == `computed || a.kind == `computed || agreeing(type_in(e), type_in(a), e.kind != `field)
type_in(e) => if e.kind == `method then type_of(e.f) else e.type
// A method's first parameter is the value, and its type is not compared: an override takes its own type.
agreeing(et, at, method) => if method && is_signature(at) then signature_fits(et, at, 1) else fits(et, at)
// A loose type: the type asked by its names and their types.
export loose(t) => {name: "~" ++ t.name, members: t.members, loose: true}

// ---- Signatures (ruled 2026-12-07, docs/records/book-pass/types-and-conformance.md section 7) ----
// A function written with types carries them on its type: `params`, the type of each parameter in order, and
// `returns`. A place with no type written holds nothing. That is the function's signature. A function written
// with no types has none, and the plain `Function` is the type every function conforms to.
export is_signature(t) => count(t) > 2 && has_key(t, `params, 0)
// Whether the signature `over` conforms to the signature `base`, compared from the parameter `from` on. They
// take the same number of arguments, a rest parameter counting as one; `over` accepts at least what `base`
// accepts in each place; and what `over` returns conforms to what `base` returns. A place with no type
// conforms to nothing but a place with no type, and everything conforms to it.
export signature_fits(over, base, from) =>
  is_signature(over) && count(over.params) == count(base.params) && has_key(over, `rest, 0) == has_key(base, `rest, 0) && params_fit(over.params, base.params, from) && returns_fit(over.returns, base.returns)
params_fit(o, b, i) => i >= count(o) || (count(o[i]) == 0 || count(b[i]) > 0 && fits(b[i], o[i])) && params_fit(o, b, i + 1)
returns_fit(o, b) => count(b) == 0 || count(o) > 0 && fits(o, b)
// A signature with no body, as a type: `Function.of([Int, Int], Bool)`. Its name spells it.
export signature(params, returns) => {name: "Function.of([" ++ places_text(params, 0, "") ++ "], " ++ place_text(returns) ++ ")", members: {}, params: params, returns: returns}
places_text(ps, i, out) => if i == count(ps) then out else places_text(ps, i + 1, out ++ (if i == 0 then "" else ", ") ++ place_text(ps[i]))
place_text(t) => if count(t) == 0 then "_" else t.name
// How a refusal spells the signature of a function.
export signature_text(t) => if is_signature(t) then signature(t.params, t.returns).name else "a function with no types"
// The type an interface asks where its spec writes a function: the function's signature, or `Function` where it has none.
export asked_of(f) => if is_signature(type_of(f)) then signature(type_of(f).params, type_of(f).returns) else Function
