// The types of the standard language's values, and their members.
//
// Whose: the kernel stream (lane R), and the boundary of the fourth
// harness-decided trial (docs/plans/harness-decided-trials.md section
// 12), which builds the members of `Int`, `Float`, `String`, `Bool`,
// `Object` and `Array` here.
//
// A type is {name, methods, computed}. A member of a value is one of
// three kinds, and `member` of next/ext/standard/lib/standard.alg looks
// for them in this order:
//
//   a field             an entry of the value itself
//   a computed member   `computed.name`, a function of the value, applied
//                       when the member is read: `"hello".length`
//   a method            `methods.name`, a function of the value and then
//                       its arguments, given bound: `"hello".trim()`
//
// A sign is a method of its first operand's type: `a + b` is
// `methods.add` of the type of `a`. A type with no such method refuses.
// `shown` is the method that gives a value's text, as `print` writes it.
//
// A computed member is a function of the value alone (`length: a => typed(count(a), Int)`).
// Two arrays cannot be compared with `==` here, so a claim about an array compares its length and its elements.
// `Object.keys` is linear in the entries: objects of 300, 1000 and 3000 entries gave their keys, and the steps
// beyond writing the object were within the noise of its own steps (13.6M against 13.6M at 3000).
//
// Written in Allegretto: here `+` is the integer operation and a text
// written out carries no type. `typed` gives a value its type.
import value

typed = value.typed
type_of = value.type_of
has_type = value.has_type

// The other operand of a sign, where it is of the type the method takes; a refusal otherwise.
other(t, sign, b) => if has_type(b, t) then b else refuse("no " ++ sign ++ " of " ++ t.name ++ " and " ++ type_of(b).name)
export truth(b) => typed(b, Bool)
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
  neg: a => typed(-a, Int),
  shown: a => typed(int.text(a), String)},
  computed: {}}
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
  neg: a => typed(float.neg(a), Float),
  shown: a => typed(float.text(a), String)},
  computed: {}}
export String = {name: "String", methods: {
  concat: (a, b) => typed(a ++ other(String, "++", b), String),
  eq: equal(String),
  shown: a => a},
  computed: {}}
export Bool = {name: "Bool", methods: {
  eq: equal(Bool),
  not: a => truth(!a),
  shown: a => typed(if a then "true" else "false", String)},
  computed: {}}
export Array = {name: "Array", methods: {}, computed: {length: a => typed(count(a), Int)}}
// Helper of `Object.keys`: the names of an object's entries, in the order written; each is the symbol that names it, as `key` gives it.
names(o, i, out) => if i == count(o) then out else names(o, i + 1, put(out, [], key(o, i)))
export Object = {name: "Object", methods: {keys: o => typed(names(o, 0, []), Array)}, computed: {}}
export Function = value.Function
export None = {name: "None", methods: {eq: (a, b) => truth(type_of(b).name == "None"), shown: a => typed("none", String)}, computed: {}}
export Error = {name: "Error", methods: {}, computed: {}}
