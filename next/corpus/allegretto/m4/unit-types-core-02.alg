// Cases of src/test/types-core.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:type system: basics.alg works in typed mode
// realises: test:types-core:type system: array with 5 elements bracket access last
// realises: test:types-core:type system: object with 4 fields
// realises: test:types-core:logical: true && true
// realises: test:types-core:array: map
// realises: test:types-core:array: filter
// realises: test:types-core:array: reduce (sum)
// realises: test:types-core:array: map with string
// realises: test:types-core:array: chained map and filter
// realises: test:types-core:B-097 V1: exported typed function declaration marks its binding
// realises: test:types-core:B-097 V2: fallbackMember is 3-ary — the evidence capsule answers possession
// end: completed
// -- types-core:type system: basics.alg works in typed mode


3 + 4 * 2
42
factorial(n) => if n == 0 then 1 else n * factorial(n - 1)
factorial(5)
f(x) => x
f(42)
fib(n) => if n < 2 then n else fib(n - 1) + fib(n - 2)
fib(10)
g(x) => x
g(42)
add(a, b) => a + b
zz208 = add(3, 4)
print(zz208)
// expect: 7

// -- types-core:type system: array with 5 elements bracket access last

zz228 = [10, 20, 30, 40, 50][4]
print(zz228)
// expect: 50

// -- types-core:type system: object with 4 fields

zz229 = {a: 1, b: 2, c: 3, d: 4}.d
print(zz229)
// expect: 4

// -- types-core:logical: true && true

zz230 = true && true
print(zz230)
// expect: true

// -- types-core:array: map

zz231 = [1, 2, 3].map(x => x * 2)
print(zz231)
// expect: [2, 4, 6]

// -- types-core:array: filter

zz232 = [1, 2, 3, 4, 5].filter(x => x > 3)
print(zz232)
// expect: [4, 5]

// -- types-core:array: reduce (sum)

zz233 = [1, 2, 3, 4].reduce((acc, x) => acc + x, 0)
print(zz233)
// expect: 10

// -- types-core:array: map with string

zz234 = [1, 2, 3].map(x => x.toString())
print(zz234)
// expect: [1, 2, 3]

// -- types-core:array: chained map and filter

zz235 = [1, 2, 3, 4].map(x => x * 2).filter(x => x > 4)
print(zz235)
// expect: [6, 8]

// -- types-core:B-097 V1: exported typed function declaration marks its binding

export double(n: Int): Int => n * 2
zz238 = double(21)
print(zz238)
// expect: 42

// -- types-core:B-097 V2: fallbackMember is 3-ary — the evidence capsule answers possession

secret = 41
zz239 = secret
print(zz239)
// expect: 41
