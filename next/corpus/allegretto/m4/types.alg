// The text of next/corpus/programs/tests/types.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// language: standard
// realises: pin:tests/types.alg#1
// realises: pin:tests/types.alg#2
// realises: pin:tests/types.alg#3
// realises: pin:tests/types.alg#4
// realises: pin:tests/types.alg#5
// realises: pin:tests/types.alg#6
// realises: pin:tests/types.alg#7
// realises: pin:tests/types.alg#8
// realises: pin:tests/types.alg#9
// realises: pin:tests/types.alg#10
// realises: pin:tests/types.alg#11
// realises: pin:tests/types.alg#12
// realises: test:grammar2-language:grammar2/std: types.alg runs end-to-end
// realises: test:types-core:file: types.alg
// end: completed
// Allegro Standard - Type System Tests
// Tests typed literals, type-directed dispatch, and type propagation.

// Int literals are typed
x = 42
print(x)
// expect: 42

// Int arithmetic preserves types
print(3 + 4 * 2)
// expect: 11

// String literals are typed
greeting = "hello"
print(greeting)
// expect: hello

// String concatenation via +
print("hello" + " " + "world")
// expect: hello world

// Float literals
pi = 3.14
print(pi)
// expect: 3.14

// Float arithmetic
print(1.5 + 2.5)
// expect: 4

print(7.0 / 2.0)
// expect: 3.5

// Bool literals
print(true)
// expect: true

print(false)
// expect: false

// Comparisons (return Bool)
print(3 < 5)
// expect: true

print(10 == 10)
// expect: true

print(3 != 4)
// expect: true
