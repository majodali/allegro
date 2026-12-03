// The standard language's notation, and the thinnest functions its
// forms can call.
//
// Whose: the kernel stream (lane R). Chunk N2b of docs/plans/book-pass.md
// section 7. What each form calls is the seam,
// docs/records/book-pass/m4-types-seam.md section 2, with the rulings of
// docs/records/book-pass/m4-types-surface.md section 10.
//
// `language` is the notation. It adds no rule to Allegretto's grammar:
// it changes what the forms give. By the seam's rule a form names one
// function of this module and hands it the parts, and decides nothing
// about types.
//
//   42, 1.5, "a", true     literal(`int, 42), and so for `float, `text
//                          and `truth
//   [a, b]                 array([a, b])
//   {x: a}                 object({x: a})
//   a + b, each sign       operated_2(`add, a, b): the sign's name
//   a != b                 operated_1(`not, operated_2(`eq, a, b))
//   -a, !a                 operated_1(`neg, a), operated_1(`not, a)
//   a && b, a || b         both(a, b), either(a, b)
//   p.a                    member(p, `a)
//   p[i]                   at(p, i)
//   f(a, b)                applied(f)(a, b)
//   a |> f                 applied(f)(a)
//
// A function with no annotation is left as it is written, and so is a
// symbol. A minus before a number written out is part of the number.
//
// The functions below the notation are NOT the types extension. They
// are the least that lets a program of each form run: four types of
// values written out, with the methods of their signs. What a type is,
// `Type.define`, methods bound to a value, interfaces and conformance
// are the types extension's, which replaces these bodies and keeps
// their names.
import change
import grammar
import levels
import rules

// ---- What a value carries ----

// One field, which no primitive hands on: what a primitive gives carries no type.
write = register(`type, rules.nothing)
typed(value, t) => write(value, t)
// The type of a value. A function carries none and is one by its kind; nothing else is.
export type_of(v) => type_or(v, carried(v, `type, []))
type_or(v, t) =>
  if count(t) > 0 then t
  else if kind(v) == `function then Function
  else refuse("a value with no type: no function of the standard language made it")
has_type(v, t) => type_of(v).name == t.name

// ---- The types of values written out ----

// The other operand of a sign, where it is of the type the method takes; a refusal otherwise.
other(t, sign, b) => if has_type(b, t) then b else refuse("no " ++ sign ++ " of " ++ t.name ++ " and " ++ type_of(b).name)
truth(b) => typed(b, Bool)
// Equal: of one type, and the same.
equal(t) => (a, b) => truth(type_of(b).name == t.name && a == b)

export Int = {name: "Int", methods: {
  add: (a, b) => typed(a + other(Int, "+", b), Int),
  sub: (a, b) => typed(a - other(Int, "-", b), Int),
  mul: (a, b) => typed(a * other(Int, "*", b), Int),
  div: (a, b) => typed(a / other(Int, "/", b), Int),
  mod: (a, b) => typed(a % other(Int, "%", b), Int),
  lt: (a, b) => truth(a < other(Int, "<", b)),
  le: (a, b) => truth(a <= other(Int, "<=", b)),
  gt: (a, b) => truth(a > other(Int, ">", b)),
  ge: (a, b) => truth(a >= other(Int, ">=", b)),
  eq: equal(Int),
  neg: a => typed(-a, Int)}}
export Float = {name: "Float", methods: {
  add: (a, b) => typed(float.add(a, other(Float, "+", b)), Float),
  sub: (a, b) => typed(float.sub(a, other(Float, "-", b)), Float),
  mul: (a, b) => typed(float.mul(a, other(Float, "*", b)), Float),
  div: (a, b) => typed(float.div(a, other(Float, "/", b)), Float),
  lt: (a, b) => truth(float.lt(a, other(Float, "<", b))),
  le: (a, b) => truth(float.le(a, other(Float, "<=", b))),
  gt: (a, b) => truth(float.gt(a, other(Float, ">", b))),
  ge: (a, b) => truth(float.ge(a, other(Float, ">=", b))),
  eq: (a, b) => truth(has_type(b, Float) && float.eq(a, b)),
  neg: a => typed(float.neg(a), Float)}}
export String = {name: "String", methods: {
  concat: (a, b) => typed(a ++ other(String, "++", b), String),
  eq: equal(String)}}
export Bool = {name: "Bool", methods: {
  eq: equal(Bool),
  not: a => truth(!a)}}
export Array = {name: "Array", methods: {}}
export Object = {name: "Object", methods: {}}
export Function = {name: "Function", methods: {}}

// ---- What the forms call ----

export literal(what, value) =>
  if what == `int then typed(value, Int)
  else if what == `float then typed(value, Float)
  else if what == `text then typed(value, String)
  else typed(value, Bool)
export array(items) => typed(items, Array)
export object(entries) => typed(entries, Object)

// A sign is a method of its first operand's type. A type with no such method refuses.
export operated_2(sign, a, b) => method(type_of(a), sign)(a, b)
// A sign with one operand. A function takes a fixed number of arguments, so each number of operands has a function,
// named by the number. No sign takes three.
export operated_1(sign, a) => method(type_of(a), sign)(a)
method(t, sign) => method_at(t, sign, 0)
method_at(t, sign, i) =>
  if i == count(t.methods) then refuse("no " ++ spelling(sign) ++ " on " ++ t.name)
  else if key(t.methods, i) == sign then t.methods[i]
  else method_at(t, sign, i + 1)

// The second operand is an argument, and an argument is evaluated only where it is needed.
export both(a, b) => if a then b else a
export either(a, b) => if a then a else b

// An entry of an object, by its name. A structure with no type is a module or a capability, and is read the same way.
export member(p, name) => if is_plain(p) || has_type(p, Object) then get(p, name) else refuse("no member " ++ spelling(name) ++ " on " ++ type_of(p).name)
is_plain(p) => kind(p) == `structure && count(carried(p, `type, [])) == 0
export at(p, i) => if has_type(p, Array) then get(p, i) else refuse("no entry by place on " ++ type_of(p).name)

// What is applied: a function, as it is.
export applied(f) => if kind(f) == `function then f else refuse("what is applied is no function")

// ---- The notation ----

// A part of the tree that calls a function of this module, whatever the text has bound under that name.
calling(name, args, at) => {k: `apply, fn: {k: `from, module: "standard", name: name, at: at}, args: args, at: at}
is_calling(v) => v.k == `apply && v.fn.k == `from
datum(name, at) => {k: `symbol, name: name, at: at}

// A literal written out: a call that remembers the number as written, for a minus before it.
a_literal(what, v) => {k: `apply, fn: {k: `from, module: "standard", name: "literal", at: v.at}, args: [datum(what, v.at), v], at: v.at, written_as: v}
is_written(v) => is_calling(v) && has_key(v, `written_as, 0)
has_key(v, k, i) => i < count(v) && (key(v, i) == k || has_key(v, k, i + 1))
// What stands in brackets is no longer a number written out.
unwritten(v) => {k: v.k, fn: v.fn, args: v.args, at: v.at}

// What an operand by itself gives.
alone(v, at) =>
  if v.k == `int then a_literal("int", v)
  else if v.k == `float then a_literal("float", v)
  else if v.k == `text then a_literal("text", v)
  else if v.k == `truth then a_literal("truth", v)
  else if v.k == `list then calling("array", [v], v.at)
  else if v.k == `record then calling("object", [v], v.at)
  else if is_written(v) then unwritten(v)
  else v

// What follows an operand. The row is nested from the left, and its first part was given by `alone`.
// An application this notation has given is marked, so that one in brackets is not given again.
application(f, args, at) => {k: `apply, fn: calling("applied", [f], at), args: args, at: at, given: true}
after_operand(v, at) =>
  if is_calling(v) || has_key(v, `given, 0) then v
  else if v.k == `apply then application(after_operand(v.fn, at), v.args, v.at)
  else if v.k == `dot then calling("member", [after_operand(v.object, at), datum(v.name.name, v.name.at)], v.at)
  else if v.k == `index then calling("at", [after_operand(v.object, at), v.index], v.at)
  else v

// A sign before an operand. A minus before a number written out is part of the number.
before_operand(v, at) =>
  if v.k != `unary then v
  else if v.op == "!" then calling("operated_1", [datum("not", at), v.operand], at)
  else if is_written(v.operand) && v.operand.written_as.bare then negative(v.operand.written_as, at)
  else calling("operated_1", [datum("neg", at), v.operand], at)
negative(n, at) =>
  if n.k == `float then a_literal("float", {k: `float, value: float.neg(n.value), at: at, written: n.written, bare: false})
  else if n.written == "9223372036854775808" then a_literal("int", {k: `int, value: -9223372036854775807 - 1, at: at, written: n.written, bare: false})
  else a_literal("int", {k: `int, value: -n.value, at: at, written: n.written, bare: false})

// A sign between two operands.
sign_name(sign) =>
  if sign == "+" then "add" else if sign == "-" then "sub" else if sign == "*" then "mul" else if sign == "/" then "div" else if sign == "%" then "mod"
  else if sign == "<" then "lt" else if sign == "<=" then "le" else if sign == ">" then "gt" else if sign == ">=" then "ge"
  else if sign == "==" then "eq" else if sign == "++" then "concat" else ""
between(before) => (sign, left, right, at) =>
  if sign == "&&" then calling("both", [left, right], at)
  else if sign == "||" then calling("either", [left, right], at)
  else if sign == "|>" then application(right, [left], at)
  else if sign == "!=" then calling("operated_1", [datum("not", at), calling("operated_2", [datum("eq", at), left, right], at)], at)
  else if sign_name(sign) != "" then calling("operated_2", [datum(sign_name(sign), at), left, right], at)
  else before(sign, left, right, at)

export language = [
  change.wrap(`primary, form => grammar.giving(form, alone)),
  change.wrap(`applied, form => grammar.giving(form, after_operand)),
  change.wrap(`prefixed, form => grammar.giving(form, before_operand)),
  change.wrap(`taking, form => grammar.giving(form, before_operand)),
  change.wrap(`operators, form => levels.remade(form, between(form.row.make)))]
