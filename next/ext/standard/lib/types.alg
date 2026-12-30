// The types of the standard language's values, and their members.
//
// The members of `Int`, `Float`,
// `String`, `Bool`,
// `Object` and `Array`
// are built here.
//
// A type is {name, members}.
// The members are one collection, which next/ext/standard/lib/members.alg holds and reads; its header lists
// the kinds of member.
//
// A type whose values are not structures says what they are in a third entry, `values`: the four types of
// bits do. A value conforms to such a type only where its own type says the same.
//
// The types below write a method as its function alone, and `members_of` makes the record.
//
// A sign is a method of its first operand's type: `a + b` is the member `add` of the type of
// `a`. A type with no such method refuses. `shown` is the method that gives a value's text, as
// `print` writes it.
//
// A computed member is a function of the value alone (`length: a => typed(count(a), Int)`).
// Two arrays cannot be compared with `==` here, so a claim about an array compares its length and its elements.
//
// A method takes exactly the parameters it names: a function applied to another count of arguments is
// refused, and nothing here gives a parameter a default. So `String.slice` takes a start and an end and
// `String.replace` a text to find and its replacement, and the forms with the end or a count left out are not
// built (the end of a slice, and the count of `replace`, wait for an optional argument).
// These stand as built: that a text is bytes; that `toString` is `shown`; that `split` and
// `replace` refuse an empty text to find; that `indexOf("")` is 0; which bytes are blank.
// A text is bytes: a length, a place and a count of a `String` are in bytes, and the case of a text moves the
// 26 letters of ASCII and no other byte. A `slice` past the end stops at the end, and a negative place or count is refused.
// `toString` of `Int`, `Float` and `Bool` is `shown`: the one function is bound to both names.
//
// `+` and `++` are two signs and so two methods: `String.add` is the text joined by `+`
// (tests/types.alg), `String.concat` is the text joined by `++`. Both refuse a second operand
// that is not a String, and name the sign written in the refusal.
//
// Written in Allegretto: here `+` is the integer operation and a text
// written out carries no type. `typed` gives a value its type.
import members
import value

typed = value.typed

// The other operand of a sign, where it conforms to the type the method takes; a refusal otherwise.
// The type is one of the built-in types of bits, which holds methods and no constraint, so a value
// conforms where its type has that name, or says the same kind of value and holds a member under each symbol
// of each method that can be drawn. It is the rule of next/ext/standard/lib/conformance.alg, which this module
// cannot import, with the parts a built-in type of bits leaves nothing to ask taken out.
other(t, sign, b) => if has_type(b, t) || drew(type_of(b), t) then b else refuse("no " ++ sign ++ " of " ++ t.name ++ " and " ++ type_of(b).name)
drew(bt, t) => count(bt) > 2 && key(bt, 2) == `values && bt.values == t.values && holds_under(bt.members, t.members, 0)
holds_under(have, asked, i) => i == members.size(asked) || (!members.drawable(members.nth(asked, i)) || members.under(have, members.nth(asked, i).symbols[0], 0) >= 0) && holds_under(have, asked, i + 1)
export truth(b) => typed(b, Bool)
// Equal: of one type, and the same.
equal(t) => (a, b) => truth(type_of(b).name == t.name && a == b)

// ---- Coercions ----
// Two values of different types are equal where a coercion is declared from the type of one to the type of the
// other, and the one coerced equals the other by that type's `eq`. Where none is declared they are not equal:
// that is an answer and no refusal. One coercion is declared, from `Int` to `Float`: the nearest float. A text
// cannot declare one yet.
coercions = [{from: "Int", to: "Float", by: a => typed(int.float(a), Float)}]
declared(from, to, i) => if i == count(coercions) then -1 else if coercions[i].from == from.name && coercions[i].to == to.name then i else declared(from, to, i + 1)
across(a, b) => across_by(a, b, declared(type_of(a), type_of(b), 0), declared(type_of(b), type_of(a), 0))
across_by(a, b, there, back) =>
  if there >= 0 then eq_item(apply(coercions[there].by, [a]), b)
  else if back >= 0 then eq_item(a, apply(coercions[back].by, [b]))
  else truth(false)

// What a value of `Int`, `Float` and `Bool` shows, and also what its `toString` gives: the same text.
shown_int(a) => typed(int.text(a), String)
shown_float(a) => typed(float.text(a), String)
shown_bool(a) => typed(if a then "true" else "false", String)

// ---- Text: a text is bytes, and a position and a count count bytes ----
text_size(a) => bits.length(a) / 8
// The bytes of a text from a position, for a count; carries no type.
text_part(a, from, n) => bits.slice(a, from * 8, n * 8)
// An Int argument that is a count or a place: it is not negative.
text_place(who, n) => if other(Int, who, n) < 0 then refuse(who ++ " takes a number of at least 0") else n
text_upto(n, limit) => if n < limit then n else limit
text_range(a, from, to) => if to <= from then "" else text_part(a, from, to - from)
// Where a text first holds another, from a position on, or -1. `text.until` counts to the end of the text where there is none.
text_find(a, s, from) => if text_size(s) == 0 then from else text_seek(from, text.until(a, from, s), text_size(a))
text_seek(from, until, n) => if from + until < n then from + until else -1
// The pieces of a text between the places another holds, in order, from a position on. The other is not empty.
text_pieces(a, s, from, out) =>
  if text_size(s) == 0 then refuse("a text is cut at an empty text")
  else text_pieces_found(a, s, from, text_find(a, s, from), out)
// `at` is where `text_find` found the other from `from`, or -1: the last piece, or a piece and the pieces after it.
text_pieces_found(a, s, from, at, out) =>
  if at < 0 then put(out, [], typed(text_part(a, from, text_size(a) - from), String))
  else text_pieces(a, s, at + text_size(s), put(out, [], typed(text_part(a, from, at - from), String)))
// The same pieces, cut at the first `left` places only: what follows the last cut is one piece.
text_cut(a, s, from, left, out) =>
  if text_size(s) == 0 then refuse("a text is cut at an empty text")
  else text_cut_found(a, s, from, left, if left == 0 then -1 else text_find(a, s, from), out)
text_cut_found(a, s, from, left, at, out) =>
  if at < 0 then put(out, [], typed(text_part(a, from, text_size(a) - from), String))
  else text_cut(a, s, at + text_size(s), left - 1, put(out, [], typed(text_part(a, from, at - from), String)))
text_joined_with(ps, between, i, out) => if i == count(ps) then out else text_joined_with(ps, between, i + 1, if i == 0 then ps[0] else out ++ between ++ ps[i])
// A byte of ASCII white space: tab to carriage return, and the space.
text_blank(b) => b == 32 || (b >= 9 && b <= 13)
text_skip_blank(a, i) => if i < text_size(a) && text_blank(text.byte(a, i)) then text_skip_blank(a, i + 1) else i
// The place after the last byte that is not blank, searching back from a place down to a floor.
text_back_blank(a, i, floor) => if i > floor && text_blank(text.byte(a, i - 1)) then text_back_blank(a, i - 1, floor) else i
text_trimmed(a, lead) => text_part(a, lead, text_back_blank(a, text_size(a), lead) - lead)
// The case of a text, for ASCII: a byte of the 26 that begin at `lo` is moved by `shift`.
text_shift_byte(b, lo, shift) => if b >= lo && b < lo + 26 then b + shift else b
text_shifted(a, lo, shift, i, out) =>
  if i == text_size(a) then out
  else text_shifted(a, lo, shift, i + 1, out ++ bits.slice(text_shift_byte(text.byte(a, i), lo, shift), 56, 8))
text_repeated(a, n, out) => if n == 0 then out else text_repeated(a, n - 1, out ++ a)
text_codes(a, i, out) => if i == text_size(a) then out else text_codes(a, i + 1, put(out, [], typed(text.byte(a, i), Int)))

// A method whose last arguments need not be written. `defaults` holds one entry for each
// parameter: nothing, or a function of the arguments before it that gives the argument where none is written.
// The first argument of a method is the value itself. `applied` of standard.alg fills them in.
with_defaults(f, defaults) => typed(f, {defaults: defaults, name: "Function", members: {}})

// A type is a value, and its type is `Type`.
// `Type` is its own type. Two types are equal where they are one type, and a type is known by its name.
// A type carries no field: a field on it is handed to every primitive that reads it, which a call pays for
// (measured: 361 steps a call for 281). It is known by its shape: a structure with no type whose first entries
// are `name` and `members`. `type_of` here is `type_of` of value.alg with that one case more, looked at last.
// The type a function written with types carries is one too: it begins `name`, `params`, or with `defaults` or
// `rest`, which the function that applies it reads first.
export is_type(v) => count(v) > 1 && ((key(v, 0) == `name && (key(v, 1) == `members || key(v, 1) == `params)) || key(v, 0) == `defaults || key(v, 0) == `rest)
export type_of(v) => type_or(v, carried(v, `type, []))
type_or(v, t) =>
  if count(t) > 0 then t
  else if kind(v) == `function then Function
  else if kind(v) == `structure && is_type(v) then Type
  else refuse("a value with no type: no function of the standard language made it")
export has_type(v, t) => type_of(v).name == t.name
export member_symbol = members.member_symbol
export method_of(from, name, f) => members.method_of(f, [members.member_symbol(from, name)], true)
export computed_of = members.computed_of
members_of(from, written) => listed(from, written, 0, members.empty)
listed(from, written, i, out) => if i == count(written) then out else listed(from, written, i + 1, members.put_named(out, key(written, i), if kind(written[i]) == `function then method_of(from, key(written, i), written[i]) else written[i]))
export Type = {name: "Type", members: members_of("Type", {
  eq: (a, b) => truth(type_of(b).name == "Type" && a.name == b.name),
  shown: a => typed(a.name, String),
  symbol: (t, text) => symbol_of(t, symbol(text))})}
// The member symbol under which a type holds the member of a base name: `A.symbol("x")`.
symbol_of(t, name) => symbol_in(t, name, members.named(t.members, name, 0))
symbol_in(t, name, e) => if count(e) == 0 || e.kind == `computed then refuse("no member " ++ spelling(name) ++ " on " ++ t.name ++ " has a symbol") else e.symbols[0]

export Int = {name: "Int", members: members_of("Int", {
  add: (a, b) => typed(a + other(Int, "+", b), Int),
  sub: (a, b) => typed(a - other(Int, "-", b), Int),
  mul: (a, b) => typed(a * other(Int, "*", b), Int),
  div: (a, b) => typed(a / other(Int, "/", b), Int),
  mod: (a, b) => typed(a % other(Int, "%", b), Int),
  lt: (a, b) => truth(a < other(Int, "<", b)),
  le: (a, b) => truth(a <= other(Int, "<=", b)),
  gt: (a, b) => truth(a > other(Int, ">", b)),
  ge: (a, b) => truth(a >= other(Int, ">=", b)),
  eq: (a, b) => if has_type(b, Int) then truth(a == b) else across(a, b),
  neg: a => typed(-a, Int),
  shown: shown_int,
  toString: shown_int}), values: `bits}
export Float = {name: "Float", members: members_of("Float", {
  add: (a, b) => typed(float.add(a, other(Float, "+", b)), Float),
  sub: (a, b) => typed(float.sub(a, other(Float, "-", b)), Float),
  mul: (a, b) => typed(float.mul(a, other(Float, "*", b)), Float),
  div: (a, b) => typed(float.div(a, other(Float, "/", b)), Float),
  lt: (a, b) => truth(float.lt(a, other(Float, "<", b))),
  le: (a, b) => truth(float.le(a, other(Float, "<=", b))),
  gt: (a, b) => truth(float.gt(a, other(Float, ">", b))),
  ge: (a, b) => truth(float.ge(a, other(Float, ">=", b))),
  eq: (a, b) => if has_type(b, Float) then truth(float.eq(a, b)) else across(a, b),
  neg: a => typed(float.neg(a), Float),
  shown: shown_float,
  toString: shown_float}), values: `bits}
export String = {name: "String", members: members_of("String", {
  add: (a, b) => typed(a ++ other(String, "+", b), String),
  concat: (a, b) => typed(a ++ other(String, "++", b), String),
  eq: equal(String),
  slice: with_defaults((a, start, end) => typed(text_range(a, text_upto(text_place("slice", start), text_size(a)), text_upto(text_place("slice", end), text_size(a))), String),
    [[], [], (a, start) => typed(text_size(a), Int)]),
  indexOf: (a, s) => typed(text_find(a, other(String, "indexOf", s), 0), Int),
  includes: (a, s) => truth(text_find(a, other(String, "includes", s), 0) >= 0),
  startsWith: (a, s) => truth(text.starts(a, 0, other(String, "startsWith", s))),
  endsWith: (a, s) => truth(text_size(other(String, "endsWith", s)) <= text_size(a) && text.starts(a, text_size(a) - text_size(s), s)),
  trim: a => typed(text_trimmed(a, text_skip_blank(a, 0)), String),
  replace: with_defaults((a, s, replacement, limit) => typed(text_joined_with(text_cut(a, other(String, "replace", s), 0, text_place("replace", limit), []), other(String, "replace", replacement), 0, ""), String),
    [[], [], [], (a, s, replacement) => typed(text_size(a), Int)]),
  toUpperCase: a => typed(text_shifted(a, 97, -32, 0, ""), String),
  toLowerCase: a => typed(text_shifted(a, 65, 32, 0, ""), String),
  charAt: (a, i) => typed(if text_place("charAt", i) < text_size(a) then text_part(a, i, 1) else "", String),
  repeat: (a, n) => typed(text_repeated(a, text_place("repeat", n), ""), String),
  split: (a, s) => typed(text_pieces(a, other(String, "split", s), 0, []), Array),
  toCharCodes: a => typed(text_codes(a, 0, []), Array),
  shown: a => a,
  toString: a => a,
  length: computed_of(a => typed(text_size(a), Int))}), values: `bits}
export Bool = {name: "Bool", members: members_of("Bool", {
  eq: equal(Bool),
  not: a => truth(!a),
  shown: shown_bool,
  toString: shown_bool}), values: `bits}
// A function applied to the arguments written, and to its defaults for those that are not.
// What a function carries as its type may hold `defaults`: an entry for each parameter, nothing or a function
// of the arguments before it. The last arguments may be left out where each has a default, and a default is
// worked out from the arguments before it, those filled in among them.
// A function that carries nothing has no default. One that has defaults carries them as the first entry of its
// type, so a call finds them, or finds none, with no search.
export called(f, args) => apply(f, completed(carried(f, `type, []), args))
completed(t, args) =>
  if count(t) == 0 then args
  else if key(t, 0) == `defaults then (if count(args) < count(t.defaults) then completed_from(t.defaults, args) else args)
  else if key(t, 0) == `rest then gathered(t.rest, args)
  else args
// A function whose last parameter takes the rest:
// it carries `rest` as the first entry of its type, the number of parameters before the last. The arguments
// after those are handed as one array, which is empty where none is written.
gathered(n, args) =>
  if count(args) < n then refuse("argument " ++ shown_int(count(args) + 1) ++ " of " ++ shown_int(n) ++ " before the rest is not written")
  else put(items_range(args, 0, n, []), [], typed(items_range(args, n, count(args), []), Array))
export with_rest(f, n) => typed(f, {rest: n, name: "Function", members: {}})
completed_from(defaults, args) =>
  if count(args) == count(defaults) then args
  else if kind(defaults[count(args)]) != `function then refuse("argument " ++ shown_int(count(args) + 1) ++ " of " ++ shown_int(count(defaults)) ++ " is not written and has no default")
  else completed_from(defaults, put(args, [], apply(defaults[count(args)], args)))

// The methods of an array. Each gives a new array: an array is a value. A place is counted from 0, and one past
// the end is the end. A function handed to `map`, `filter` or `reduce` is applied with its defaults, as a call written out is.
// One `put` for each item kept, and the kernel's `put` copies: the work grows with the square of the items.
items_range(a, i, to, out) => if i >= to then out else items_range(a, i + 1, to, put(out, [], a[i]))
items_mapped(a, f, i, out) => if i == count(a) then out else items_mapped(a, f, i + 1, put(out, [], called(f, [a[i]])))
items_kept(a, f, i, out) => if i == count(a) then out else items_kept(a, f, i + 1, if called(f, [a[i]]) then put(out, [], a[i]) else out)
items_folded(a, f, i, acc) => if i == count(a) then acc else items_folded(a, f, i + 1, called(f, [acc, a[i]]))
items_joined(a, b) => items_range(b, 0, count(b), items_range(a, 0, count(a), []))
// An array is of the type `Array`, or of a type `Array` gives when it is applied, as `Array[Int]`: that type
// says so in `generic`.
export is_array(t) => t.name == "Array" || count(t) == 4 && key(t, 2) == `generic && t.generic == "Array"
an_array(sign, b) => if is_array(type_of(b)) then b else refuse("no " ++ sign ++ " of Array and " ++ type_of(b).name)
// What an array shows: what each item shows, in brackets, with ", " between. An item whose type has no `shown` refuses.
shown_items(a, i, out) => if i == count(a) then out else shown_items(a, i + 1, out ++ (if i == 0 then "" else ", ") ++ shown_item(a[i]))
shown_item(v) => shown_by(type_of(v), members.named(type_of(v).members, `shown, 0), v)
shown_by(t, e, v) => if count(e) > 0 && e.kind == `method then apply(e.f, [v]) else refuse("no shown on " ++ t.name)
// Two items are equal where the first's type says so: its `eq`, asked of both. A type with no `eq` refuses.
eq_item(a, b) => eq_by(type_of(a), members.named(type_of(a).members, `eq, 0), a, b)
eq_by(t, e, a, b) => if count(e) > 0 && e.kind == `method then apply(e.f, [a, b]) else refuse("no eq on " ++ t.name)
// Two arrays are equal where they are of one type, have as many items, and each item equals the one in its place.
// `Array[Int]` and `Array[Float]` are two types with no coercion between them, so `[1] == [1.0]` is false.
items_equal(a, b, i) => i == count(a) || (if eq_item(a[i], b[i]) then items_equal(a, b, i + 1) else false)
export Array = {name: "Array", members: members_of("Array", {
  eq: (a, b) => truth(is_array(type_of(b)) && type_of(a).name == type_of(b).name && count(a) == count(b) && items_equal(a, b, 0)),
  shown: a => typed("[" ++ shown_items(a, 0, "") ++ "]", String),
  slice: with_defaults((a, start, end) => typed(items_range(a, text_upto(text_place("slice", start), count(a)), text_upto(text_place("slice", end), count(a)), []), Array),
    [[], [], (a, start) => typed(count(a), Int)]),
  concat: (a, b) => typed(items_joined(a, an_array("concat", b)), Array),
  map: (a, f) => typed(items_mapped(a, f, 0, []), Array),
  filter: (a, f) => typed(items_kept(a, f, 0, []), Array),
  reduce: (a, f, first) => items_folded(a, f, 0, first),
  length: computed_of(a => typed(count(a), Int))})}
// Helper of `Object.keys`: the names of an object's entries, in the order written; each is the symbol that names it, as `key` gives it.
// One `put` per entry, and the kernel's `put` copies the structure each time: the work grows with the square of the entries.
names(o, i, out) => if i == count(o) then out else names(o, i + 1, put(out, [], key(o, i)))
// Two objects are equal where they have the same names and each entry equals the entry of its name, in whatever order
// they were written. An object shows its entries in the order written: `{x: 1, y: 2}`.
// The braces are written as bytes 123 and 125: a brace in a text is not read here.
open_brace = bits.slice(123, 56, 8)
close_brace = bits.slice(125, 56, 8)
has_name(o, k, i) => i < count(o) && (key(o, i) == k || has_name(o, k, i + 1))
entries_equal(a, b, i) => i == count(a) || (if has_name(b, key(a, i), 0) && eq_item(a[i], get(b, key(a, i))) then entries_equal(a, b, i + 1) else false)
shown_entries(o, i, out) => if i == count(o) then out else shown_entries(o, i + 1, out ++ (if i == 0 then "" else ", ") ++ spelling(key(o, i)) ++ ": " ++ shown_item(o[i]))
export Object = {name: "Object", members: members_of("Object", {
  eq: (a, b) => truth(type_of(b).name == "Object" && count(a) == count(b) && entries_equal(a, b, 0)),
  shown: o => typed(open_brace ++ shown_entries(o, 0, "") ++ close_brace, String),
  keys: o => typed(names(o, 0, []), Array)})}
export Function = value.Function
// The type every value conforms to: it asks for no member, by name or by symbol.
export Any = {name: "Any", members: {}, loose: true}
export None = {name: "None", members: members_of("None", {eq: (a, b) => truth(type_of(b).name == "None"), shown: a => typed("none", String)})}
// An error shows what was raised with it, in brackets after `error`.
export Error = {name: "Error", members: members_of("Error", {shown: e => typed("error(" ++ shown_item(carried(e, `error, [])) ++ ")", String)})}
