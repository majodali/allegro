// A stand-in for the standard language: its notation, and the two
// functions the notation's parts call.
//
// Whose: the kernel stream (lane R). Chunk N1 of
// docs/records/book-pass/standard-notation-scope.md. It is here to show
// that a language which is more than Allegretto with forms added can be
// one notation, handed to a reading by whoever begins it. Nothing of it
// is the standard language's design: the types extension, of milestone
// 4, says what a type is and what a sign does.
//
// `language` is the notation. It changes what two of Allegretto's forms
// give, and adds none:
//
//   a number or a text written out   a call of `literal`, in place of the
//                                    bare value
//   the signs `+` and `-`            a call of `sum` or `difference`, in
//                                    place of the integer operation
//
// So in a text read in it, `1 + 2` and `"a" + "b"` are both read, and
// what `+` does is by what its operands are.
import change
import grammar
import levels
import rules

// ---- What the notation's parts call ----

// A value carries what it is, in a field this module owns.
write = register(`is, rules.nothing)
// A literal: the value written, carrying what it is.
export literal(what, value) => write(value, what)
export is_a(x) => carried(x, `is, `unknown)
export sum(a, b) =>
  if is_a(a) == `number && is_a(b) == `number then write(a + b, `number)
  else if is_a(a) == `text && is_a(b) == `text then write(a ++ b, `text)
  else refuse("no + of " ++ spelling(is_a(a)) ++ " and " ++ spelling(is_a(b)))
export difference(a, b) =>
  if is_a(a) == `number && is_a(b) == `number then write(a - b, `number)
  else refuse("no - of " ++ spelling(is_a(a)) ++ " and " ++ spelling(is_a(b)))

// ---- The notation ----

// A part of the tree that calls a function of this module, whatever the text has bound under that name.
calling(name, args, at) => {k: `apply, fn: {k: `from, module: "standard", name: name, at: at}, args: args, at: at}
// What an operand by itself gives: a literal becomes a call.
typed(v, at) =>
  if v.k == `int then calling("literal", [{k: `symbol, name: "number", at: v.at}, v], v.at)
  else if v.k == `text then calling("literal", [{k: `symbol, name: "text", at: v.at}, v], v.at)
  else v
// What a sign between two operands gives: for the two this notation takes, a call; for the rest, what the row gave before.
signed(before) => (sign, left, right, at) =>
  if sign == "+" then calling("sum", [left, right], at)
  else if sign == "-" then calling("difference", [left, right], at)
  else before(sign, left, right, at)

export language = [
  change.wrap(`primary, form => grammar.giving(form, typed)),
  change.wrap(`operators, form => levels.remade(form, signed(form.row.make)))]
