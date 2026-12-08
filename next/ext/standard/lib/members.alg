// The members of a type: one collection, read by base name and by symbol, and listed with no member twice.
//
// Whose: the kernel stream (lane R). A structure of its own by the maintainer's ruling of 2026-12-07 on pull
// request #466 (docs/records/book-pass/types-and-conformance.md section 14): a type's members are found by a
// base name where one member has it, and by a member symbol; and each member is listed once, though it may
// have several symbols. No other module reads how the collection is laid out.
//
// A member is a record that says its kind:
//
//   {kind: `field, type, symbols}           the value holds an entry of that type
//   {kind: `declared, type, symbols}        a member asked for and not defined
//   {kind: `method, f, symbols, given}      a function of the value and then its arguments. `given` is false
//                                           of a method written in for a record (`new`, `invert`, `eq`,
//                                           `shown`), which a type that draws this one does not receive
//   {kind: `computed, f}                    a function of the value, applied when the member is read
//   {kind: `constraint, f, symbols}         a function that holds of every value of the type; with `each`, a
//                                           type, it is that each element of the value conforms to that type
//
// `symbols` holds the member's symbols: one for the type that introduced it under its base name, and more
// where a type combined members drawn from several types into one. A computed member has none.
//
// The layout. Each member is held once. It is held under its base name where it alone has that name. Members
// of one base name that a type holds apart are each held under their own first symbol, and say the base name
// in `base`. So a read by base name is one search of the names, and a listing is the entries in their order.

// The symbol of the member a type introduces under a base name. No program writes its spelling.
export member_symbol(from, name) => symbol(from ++ "::" ++ spelling(name))
// The name of the type that introduced a member, from its symbol: a refusal names it.
export introducer(s) => bits.slice(spelling(s), 0, text.until(spelling(s), 0, "::") * 8)

// ---- A member's record ----
export field_of(t, symbols) => {kind: `field, type: t, symbols: symbols}
export declared_of(t, symbols) => {kind: `declared, type: t, symbols: symbols}
export method_of(f, symbols, given) => {kind: `method, f: f, symbols: symbols, given: given}
export computed_of(f) => {kind: `computed, f: f}
export constraint_of(f, symbols) => {kind: `constraint, f: f, symbols: symbols}
// The constraint of an applied array type: each element conforms to the type `each`. It says the type, so that
// one such constraint is known to hold where another holds whose type conforms to this one's.
export each_of(f, symbols, t) => {kind: `constraint, f: f, symbols: symbols, each: t}
export is_each(e) => e.kind == `constraint && count(e) > 3 && key(e, 3) == `each
// Whether a type that draws the member's type receives it.
export drawable(e) => e.kind == `field || e.kind == `declared || e.kind == `constraint || e.kind == `method && e.given
// The record with other symbols.
export with_symbols(e, symbols) => if e.kind == `method then method_of(e.f, symbols, e.given) else if is_each(e) then each_of(e.f, symbols, e.each) else if e.kind == `constraint then constraint_of(e.f, symbols) else {kind: e.kind, type: e.type, symbols: symbols}

// ---- Reading ----
export empty = {}
// Listing: how many members, and the member, its base name and the name a value holds its entry under, by place.
export size(ms) => count(ms)
export nth(ms, i) => ms[i]
export base_of(ms, i) => if is_apart(ms[i]) then ms[i].base else key(ms, i)
export entry(ms, i) => key(ms, i)
// The member under a base name, where one member has it; nothing, [], where none has it or several do.
export named(ms, name, i) => if i == count(ms) then [] else if key(ms, i) == name then ms[i] else named(ms, name, i + 1)
// Whether several members have the base name, held apart.
export shared(ms, name, i) => i < count(ms) && (is_apart(ms[i]) && ms[i].base == name || shared(ms, name, i + 1))
// The place of the first member of a base name, of the member that has a symbol, and of a member that has one
// of several symbols; -1 where there is none.
export based(ms, name, i) => if i == count(ms) then -1 else if base_of(ms, i) == name then i else based(ms, name, i + 1)
export under(ms, s, i) => if i == count(ms) then -1 else if ms[i].kind != `computed && among(s, ms[i].symbols, 0) then i else under(ms, s, i + 1)
export sharing(ms, symbols, i) => if i == count(ms) then -1 else if ms[i].kind != `computed && shares(symbols, ms[i].symbols, 0) then i else sharing(ms, symbols, i + 1)
// The symbols of every member of a base name.
export symbols_of(ms, name, i, out) => if i == count(ms) then out else symbols_of(ms, name, i + 1, if base_of(ms, i) == name && ms[i].kind != `computed then joined(out, ms[i].symbols, 0) else out)
is_apart(e) => has_key(e, `base, 0)
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
among(s, list, i) => i < count(list) && (list[i] == s || among(s, list, i + 1))
shares(a, b, i) => i < count(a) && (among(a[i], b, 0) || shares(a, b, i + 1))
// Two lists of symbols as one, with no symbol twice.
export joined(a, b, i) => if i == count(b) then a else joined(if among(b[i], a, 0) then a else put(a, [], b[i]), b, i + 1)

// ---- Writing: each gives the members anew ----
// A member under a base name that no other member has, or in the place of the one that has it.
export put_named(ms, name, e) => put(ms, name, e)
// A member in the place of another, held as that one was.
export instead(ms, i, e) => put(ms, key(ms, i), if is_apart(ms[i]) then put(e, `base, ms[i].base) else e)
// A member of a base name that others have, held apart from them, as they then are from it.
export beside(ms, name, e) => put(set_apart(ms, name, 0, {}), e.symbols[0], put(e, `base, name))
set_apart(ms, name, i, out) =>
  if i == count(ms) then out
  else if key(ms, i) == name then set_apart(ms, name, i + 1, put(out, ms[i].symbols[0], put(ms[i], `base, name)))
  else set_apart(ms, name, i + 1, put(out, key(ms, i), ms[i]))
// One member in the place of the first member of a base name, and the others of that name gone: combining.
export combined(ms, name, e, i, out, done) =>
  if i == count(ms) then out
  else if base_of(ms, i) != name then combined(ms, name, e, i + 1, put(out, key(ms, i), ms[i]), done)
  else if done then combined(ms, name, e, i + 1, out, true)
  else combined(ms, name, e, i + 1, put(out, name, e), true)
// Every member that has a symbol with another in its place.
export respelled(ms, was, now, i, out) => if i == count(ms) then out else respelled(ms, was, now, i + 1, if ms[i].kind != `computed then put(out, key(ms, i), put(ms[i], `symbols, swapped(ms[i].symbols, was(base_of(ms, i)), now(base_of(ms, i)), 0, []))) else out)
swapped(symbols, was, now, i, out) => if i == count(symbols) then out else swapped(symbols, was, now, i + 1, put(out, [], if symbols[i] == was then now else symbols[i]))
