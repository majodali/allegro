// Cases of src/test/language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:language:guard: basic guard passes
// realises: test:language:guard: basic guard fails → else
// realises: test:language:guard: with destructuring
// realises: test:language:guard: fails with destructuring → else
// realises: test:language:guard: multi-case fallthrough
// realises: test:language:guard: no guard (backward compat)
// realises: test:language:nested: struct in struct
// realises: test:language:nested: struct fail falls through
// realises: test:language:nested: mixed fields
// realises: test:language:nested: literal sub-pattern match
// realises: test:language:nested: literal sub-pattern mismatch
// realises: test:language:nested: wildcard sub-pattern
// realises: test:language:multiline: when multi-case still works
// realises: test:language:pipe: preserves types
// realises: test:language:pipe: with string
// end: completed
// -- language:guard: basic guard passes

zz74 = when 5 is n and n > 0 then "pos" else "neg"
print(zz74)
// expect: pos

// -- language:guard: basic guard fails → else

zz75 = when 0 - 5 is n and n > 0 then "pos" else "neg"
print(zz75)
// expect: neg

// -- language:guard: with destructuring

zz76 = when {x: 5} is {x} and x > 3 then "big" else "small"
print(zz76)
// expect: big

// -- language:guard: fails with destructuring → else

zz77 = when {x: 1} is {x} and x > 3 then "big" else "small"
print(zz77)
// expect: small

// -- language:guard: multi-case fallthrough


classify(n) => when n
  is x and x > 0 then "positive"
  is x and x < 0 then "negative"
  is _ then "zero"
zz78 = classify(5)
print(zz78)
// expect: positive

// -- language:guard: no guard (backward compat)

zz81 = when 42 is _ then 99 else 0
print(zz81)
// expect: 99

// -- language:nested: struct in struct

zz82 = when {a: {b: 42}} is {a: {b}} then b else 0
print(zz82)
// expect: 42

// -- language:nested: struct fail falls through

zz83 = when {a: 1} is {a: {b}} then b else 99
print(zz83)
// expect: 99

// -- language:nested: mixed fields


p = {center: {x: 10, y: 20}, radius: 5}
zz84 = when p is {center: {x, y}, radius} then x + y + radius else 0
print(zz84)
// expect: 35

// -- language:nested: literal sub-pattern match

zz85 = when {x: 42} is {x: 42} then "yes" else "no"
print(zz85)
// expect: yes

// -- language:nested: literal sub-pattern mismatch

zz86 = when {x: 42} is {x: 99} then "yes" else "no"
print(zz86)
// expect: no

// -- language:nested: wildcard sub-pattern

zz87 = when {x: 42, y: 10} is {x: _, y} then y else 0
print(zz87)
// expect: 10

// -- language:multiline: when multi-case still works

v = 2
zz89 = when v
    is 1 then 10
    is 2 then 20
    is _ then 0
print(zz89)
// expect: 20

// -- language:pipe: preserves types

zz90 = 5 |> (x => x + 1)
print(zz90)
// expect: 6

// -- language:pipe: with string

zz91 = "hello" |> (s => s.length)
print(zz91)
// expect: 5
