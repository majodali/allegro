// What a value of the standard language carries.
//
// A value carries one
// field, `type`,
// which no primitive hands on.
// This module holds
// the field.
import rules

// One field, which no primitive hands on: what a primitive gives carries no type.
write = register(`type, rules.nothing)
export typed(value, t) => write(value, t)
// The type of a value. A function carries none and is one by its kind; nothing else is.
export type_of(v) => type_or(v, carried(v, `type, []))
type_or(v, t) =>
  if count(t) > 0 then t
  else if kind(v) == `function then Function
  else refuse("a value with no type: no function of the standard language made it")
export has_type(v, t) => type_of(v).name == t.name
export Function = {name: "Function", members: {}}
