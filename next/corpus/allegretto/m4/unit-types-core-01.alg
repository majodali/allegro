// Cases of src/test/types-core.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:type system: int literal has Int type
// realises: test:types-core:type system: string literal has String type
// realises: test:types-core:type system: int arithmetic preserves type
// realises: test:types-core:type system: int subtraction
// realises: test:types-core:type system: int multiplication
// realises: test:types-core:type system: int comparison returns typed Bool
// realises: test:types-core:type system: string dot length
// realises: test:types-core:type system: int dot toString
// realises: test:types-core:type system: string dot slice
// realises: test:types-core:type system: string dot indexOf
// realises: test:types-core:type system: string trim returns typed String
// realises: test:types-core:type system: string startsWith returns typed Bool
// realises: test:types-core:type system: string split returns typed Array
// realises: test:types-core:type system: string replace returns typed String
// realises: test:types-core:type system: string toUpperCase returns typed String
// realises: test:types-core:type system: string toCharCodes returns typed Array
// realises: test:types-core:type system: string concat with +
// realises: test:types-core:type system: typed function calls
// realises: test:types-core:type system: typed recursion
// realises: test:types-core:type system: formatValue shows string without quotes for typed string
// realises: test:types-core:type system: formatValue shows int for typed int
// realises: test:types-core:type system: float literal has Float type
// realises: test:types-core:type system: float arithmetic
// realises: test:types-core:type system: float multiplication
// realises: test:types-core:type system: float division
// realises: test:types-core:type system: float comparison
// realises: test:types-core:type system: float toString
// realises: test:types-core:type system: true literal has Bool type
// realises: test:types-core:type system: false literal has Bool type
// realises: test:types-core:type system: bool toString
// realises: test:types-core:type system: empty array literal
// realises: test:types-core:type system: array with elements
// realises: test:types-core:type system: array length
// realises: test:types-core:type system: array bracket access
// realises: test:types-core:type system: array of strings
// realises: test:types-core:type system: array slice
// realises: test:types-core:type system: object field access via dot
// realises: test:types-core:type system: object bracket access
// realises: test:types-core:type system: nested object
// realises: test:types-core:type system: array with 5 elements
// end: completed
// -- types-core:type system: int literal has Int type

zz187 = 42
print(zz187)
// expect: 42

// -- types-core:type system: string literal has String type

zz188 = "hello"
print(zz188)
// expect: hello

// -- types-core:type system: int arithmetic preserves type

zz189 = 3 + 4
print(zz189)
// expect: 7

// -- types-core:type system: int subtraction

zz190 = 10 - 3
print(zz190)
// expect: 7

// -- types-core:type system: int multiplication

zz191 = 6 * 7
print(zz191)
// expect: 42

// -- types-core:type system: int comparison returns typed Bool

zz192 = 3 < 5
print(zz192)
// expect: true

// -- types-core:type system: string dot length

zz193 = "hello".length
print(zz193)
// expect: 5

// -- types-core:type system: int dot toString

zz194 = 42.toString()
print(zz194)
// expect: 42

// -- types-core:type system: string dot slice

zz195 = "hello".slice(1, 3)
print(zz195)
// expect: el

// -- types-core:type system: string dot indexOf

zz196 = "hello".indexOf("ll")
print(zz196)
// expect: 2

// -- types-core:type system: string trim returns typed String

zz197 = "  hello  ".trim()
print(zz197)
// expect: hello

// -- types-core:type system: string startsWith returns typed Bool

zz198 = "hello".startsWith("hel")
print(zz198)
// expect: true

// -- types-core:type system: string split returns typed Array

zz199 = "a,b,c".split(",")
print(zz199)
// expect: [a, b, c]

// -- types-core:type system: string replace returns typed String

zz200 = "aabb".replace("b", "x")
print(zz200)
// expect: aaxx

// -- types-core:type system: string toUpperCase returns typed String

zz201 = "hello".toUpperCase()
print(zz201)
// expect: HELLO

// -- types-core:type system: string toCharCodes returns typed Array

zz202 = "AB".toCharCodes()
print(zz202)
// expect: [65, 66]

// -- types-core:type system: string concat with +

zz203 = "hello" + " world"
print(zz203)
// expect: hello world

// -- types-core:type system: typed function calls

f(x) => x + 1
zz204 = f(5)
print(zz204)
// expect: 6

// -- types-core:type system: typed recursion

factorial(n) => if n == 0 then 1 else n * factorial(n - 1)
zz205 = factorial(5)
print(zz205)
// expect: 120

// -- types-core:type system: formatValue shows string without quotes for typed string

zz206 = "hello"
print(zz206)
// expect: hello

// -- types-core:type system: formatValue shows int for typed int

zz207 = 42
print(zz207)
// expect: 42

// -- types-core:type system: float literal has Float type

zz209 = 3.14
print(zz209)
// expect: 3.14

// -- types-core:type system: float arithmetic

zz210 = 1.5 + 2.5
print(zz210)
// expect: 4

// -- types-core:type system: float multiplication

zz211 = 2.0 * 3.5
print(zz211)
// expect: 7

// -- types-core:type system: float division

zz212 = 7.0 / 2.0
print(zz212)
// expect: 3.5

// -- types-core:type system: float comparison

zz213 = 3.14 > 2.71
print(zz213)
// expect: true

// -- types-core:type system: float toString

zz214 = 3.14.toString()
print(zz214)
// expect: 3.14

// -- types-core:type system: true literal has Bool type

zz215 = true
print(zz215)
// expect: true

// -- types-core:type system: false literal has Bool type

zz216 = false
print(zz216)
// expect: false

// -- types-core:type system: bool toString

zz217 = true.toString()
print(zz217)
// expect: true

// -- types-core:type system: empty array literal

zz218 = []
print(zz218)
// expect: []

// -- types-core:type system: array with elements

zz219 = [1, 2, 3]
print(zz219)
// expect: [1, 2, 3]

// -- types-core:type system: array length

zz220 = [10, 20, 30].length
print(zz220)
// expect: 3

// -- types-core:type system: array bracket access

zz221 = [10, 20, 30][1]
print(zz221)
// expect: 20

// -- types-core:type system: array of strings

zz222 = ["a", "b", "c"]
print(zz222)
// expect: [a, b, c]

// -- types-core:type system: array slice

zz223 = [1, 2, 3].slice(1, 3)
print(zz223)
// expect: [2, 3]

// -- types-core:type system: object field access via dot

zz224 = {x: 42, y: 7}.x
print(zz224)
// expect: 42

// -- types-core:type system: object bracket access

zz225 = {name: "alice"}["name"]
print(zz225)
// expect: alice

// -- types-core:type system: nested object

zz226 = {a: {x: 1}}.a.x
print(zz226)
// expect: 1

// -- types-core:type system: array with 5 elements

zz227 = [10, 20, 30, 40, 50]
print(zz227)
// expect: [10, 20, 30, 40, 50]
