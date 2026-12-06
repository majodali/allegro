// What a value of the standard language carries.
//
// Whose: the kernel stream (lane R). By the rulings of
// docs/records/book-pass/m4-types-surface.md: a value carries one
// field, `type`, which no primitive hands on. This module holds the
// field, and is outside the boundary of the fourth harness-decided
// trial (docs/plans/harness-decided-trials.md section 12): what a value
// carries is ruled, and no worker changes it.
import rules

// One field, which no primitive hands on: what a primitive gives carries no type.
write = register(`type, rules.nothing)
export typed(value, t) => write(value, t)
// The type of a value. A function carries none and is one by its kind. `Type` is its own type, and what it
// carries as its type is itself with no type written on it: that one structure is given `Type` here.
export type_of(v) => type_or(v, carried(v, `type, []))
type_or(v, t) =>
  if count(t) > 0 then t
  else if kind(v) == `function then Function
  else if kind(v) == `structure && count(v) > 0 && key(v, 0) == `name && v.name == "Type" then write(v, v)
  else refuse("a value with no type: no function of the standard language made it")
export has_type(v, t) => type_of(v).name == t.name
export Function = {name: "Function", methods: {}, computed: {}}
