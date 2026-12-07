// A method of a type by its sign, and the two every value is asked: what it shows, and whether it equals.
//
// Whose: the kernel stream (lane R). A module of its own by the maintainer's ruling of 2026-12-07
// (docs/records/book-pass/type-define.md section 8.5): a module is as small as it can be with no
// dependency that goes round. Moved out of next/ext/standard/lib/standard.alg with nothing changed.
import types

type_of = types.type_of
// The method of a type under a sign. A type with no such method refuses.
export method(t, sign) => method_at(t, sign, 0)
method_at(t, sign, i) =>
  if i == count(t.members) then refuse("no " ++ spelling(sign) ++ " on " ++ t.name)
  else if key(t.members, i) == sign then (if t.members[i].kind == `method then t.members[i].f else refuse("no " ++ spelling(sign) ++ " on " ++ t.name))
  else method_at(t, sign, i + 1)
// What a value shows, and whether two values are equal: the methods `shown` and `eq` of the first value's type.
export shown(v) => apply(method(type_of(v), `shown), [v])
export equal(a, b) => types.called(method(type_of(a), `eq), [a, b])
