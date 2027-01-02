// A method of a type by its sign, and the two every value is asked: what it shows, and whether it equals.
//
// A module of its own:
// a module is as small as it can be with no
// dependency that goes round.
import members
import types

type_of = types.type_of
// The method of a type under a sign. A type with no such method refuses.
export method(t, sign) => method_in(t, sign, members.named(t.members, sign, 0))
method_in(t, sign, e) => if count(e) > 0 && e.kind == `method then e.f else if count(e) > 0 && e.kind == `private then refuse(spelling(sign) ++ " is private to " ++ members.introducer(e.symbols[0])) else refuse("no " ++ spelling(sign) ++ " on " ++ t.name)
// What a value shows, and whether two values are equal: the methods `shown` and `eq` of the first value's type.
export shown(v) => apply(method(type_of(v), `shown), [v])
export equal(a, b) => types.called(method(type_of(a), `eq), [a, b])
