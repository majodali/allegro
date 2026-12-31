// The text of next/corpus/programs/tests/dot-access.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// language: standard
// realises: pin:tests/dot-access.alg#1
// realises: pin:tests/dot-access.alg#2
// realises: pin:tests/dot-access.alg#3
// realises: pin:tests/dot-access.alg#4
// realises: pin:tests/dot-access.alg#5
// realises: pin:tests/dot-access.alg#6
// realises: pin:tests/dot-access.alg#7
// realises: pin:tests/dot-access.alg#8
// realises: pin:tests/dot-access.alg#9
// realises: pin:tests/dot-access.alg#10
// realises: pin:tests/dot-access.alg#11
// realises: pin:tests/dot-access.alg#12
// realises: pin:tests/dot-access.alg#13
// realises: pin:tests/dot-access.alg#14
// realises: pin:tests/dot-access.alg#15
// realises: pin:tests/dot-access.alg#16
// realises: pin:tests/dot-access.alg#17
// realises: pin:tests/dot-access.alg#18
// realises: pin:tests/dot-access.alg#19
// realises: pin:tests/dot-access.alg#20
// realises: pin:tests/dot-access.alg#21
// realises: pin:tests/dot-access.alg#22
// realises: pin:tests/dot-access.alg#23
// realises: test:grammar2-language:grammar2/std: dot-access.alg runs end-to-end through grammar2
// realises: test:types-core:file: dot-access.alg
// end: completed
// Allegro Standard - Dot Access and Method Calls
// Tests type-directed dot dispatch, getters, and bound methods.

// String length (getter)
print("hello".length)
// expect: 5

print("".length)
// expect: 0

// String methods
print("hello world".slice(0, 5))
// expect: hello

print("hello".indexOf("ll"))
// expect: 2

print("hello".indexOf("xyz"))
// expect: -1

// Int toString
print(42.toString())
// expect: 42

// Float toString
print(3.14.toString())
// expect: 3.14

// Bool toString
print(true.toString())
// expect: true

// String concat via method-style (+ operator)
a = "foo"
b = "bar"
print(a + b)
// expect: foobar

// String trim
print("  hello  ".trim())
// expect: hello

// String startsWith / endsWith
print("hello".startsWith("hel"))
// expect: true

print("hello".endsWith("llo"))
// expect: true

print("hello".startsWith("xyz"))
// expect: false

// String includes
print("hello world".includes("world"))
// expect: true

print("hello".includes("xyz"))
// expect: false

// String replace (replaces all by default)
print("aabbcc".replace("b", "x"))
// expect: aaxxcc

// String replace with count
print("aabbcc".replace("b", "x", 1))
// expect: aaxbcc

// String case
print("hello".toUpperCase())
// expect: HELLO

print("HELLO".toLowerCase())
// expect: hello

// String charAt
print("hello".charAt(1))
// expect: e

// String repeat
print("ab".repeat(3))
// expect: ababab

// String split
s = "a,b,c".split(",")
print(s.length)
// expect: 3

// String toCharCodes
codes = "ABC".toCharCodes()
print(codes.length)
// expect: 3
