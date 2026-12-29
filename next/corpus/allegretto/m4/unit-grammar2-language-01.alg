// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: float literal produces Float-typed value
// realises: test:grammar2-language:grammar2/std: true/false resolve to Bool values
// realises: test:grammar2-language:grammar2/std: none resolves to None singleton
// realises: test:grammar2-language:grammar2/std: string literal produces String-typed value
// realises: test:grammar2-language:grammar2/std: dot access — string length getter
// realises: test:grammar2-language:grammar2/std: dot access — string method call
// realises: test:grammar2-language:grammar2/std: dot access — Int.toString()
// realises: test:grammar2-language:grammar2/std: dot access — Float.toString()
// realises: test:grammar2-language:grammar2/std: dot access — Bool.toString()
// realises: test:grammar2-language:grammar2/std: chained dot access and method calls
// realises: test:grammar2-language:grammar2/std: bound variable dot access
// realises: test:grammar2-language:grammar2/std: bracket indexing on array
// realises: test:grammar2-language:grammar2/std: array literal
// realises: test:grammar2-language:grammar2/std: array element access via bracket
// realises: test:grammar2-language:grammar2/std: empty array
// realises: test:grammar2-language:grammar2/std: array map method
// realises: test:grammar2-language:grammar2/std: object field access via dot
// realises: test:grammar2-language:grammar2/std: nested object field access
// realises: test:grammar2-language:grammar2/std: string interpolation
// realises: test:grammar2-language:grammar2/std: string interpolation with expression
// realises: test:grammar2-language:grammar2/std: array concat method
// realises: test:grammar2-language:grammar2/std: array filter/reduce chain
// realises: test:grammar2-language:grammar2/std: object with multiple fields
// realises: test:grammar2-language:grammar2/std: instanceof operator
// realises: test:grammar2-language:grammar2/std: subtypeof operator
// realises: test:grammar2-language:grammar2/std: `and` keyword as logical and
// realises: test:grammar2-language:grammar2/std: `or` keyword as logical or
// realises: test:grammar2-language:grammar2/std: `of` infix accesses MultiValue component
// realises: test:grammar2-language:grammar2/std: typed function params
// realises: test:grammar2-language:grammar2/std: typed function return type
// realises: test:grammar2-language:grammar2/std: typed lambda (paren form)
// realises: test:grammar2-language:grammar2/std: typed lambda (single-param form)
// realises: test:grammar2-language:grammar2/std: mixed typed and untyped functions coexist
// realises: test:grammar2-language:grammar2/std: when with int literal match
// realises: test:grammar2-language:grammar2/std: when with int literal miss
// realises: test:grammar2-language:grammar2/std: when with wildcard
// realises: test:grammar2-language:grammar2/std: when with ident binding
// realises: test:grammar2-language:grammar2/std: when resolve-first (known var matches)
// realises: test:grammar2-language:grammar2/std: when multi-case (inline lines)
// realises: test:grammar2-language:grammar2/std: when with structural destructuring
// end: completed
// -- grammar2-language:grammar2/std: float literal produces Float-typed value

zz23 = 3.14
print(zz23)
// expect: 3.14

// -- grammar2-language:grammar2/std: true/false resolve to Bool values

zz24 = true
print(zz24)
// expect: true

zz25 = false
print(zz25)
// expect: false

// -- grammar2-language:grammar2/std: none resolves to None singleton

zz26 = none
print(zz26)
// expect: none

// -- grammar2-language:grammar2/std: string literal produces String-typed value

zz27 = "hello"
print(zz27)
// expect: hello

// -- grammar2-language:grammar2/std: dot access — string length getter

zz28 = "hello".length
print(zz28)
// expect: 5

// -- grammar2-language:grammar2/std: dot access — string method call

zz29 = "hello".slice(0, 3)
print(zz29)
// expect: hel

// -- grammar2-language:grammar2/std: dot access — Int.toString()

zz30 = 42.toString()
print(zz30)
// expect: 42

// -- grammar2-language:grammar2/std: dot access — Float.toString()

zz31 = 3.14.toString()
print(zz31)
// expect: 3.14

// -- grammar2-language:grammar2/std: dot access — Bool.toString()

zz32 = true.toString()
print(zz32)
// expect: true

// -- grammar2-language:grammar2/std: chained dot access and method calls

zz33 = "hello".indexOf("ll")
print(zz33)
// expect: 2

// -- grammar2-language:grammar2/std: bound variable dot access

s = "a,b,c".split(",")
zz34 = s.length
print(zz34)
// expect: 3

// -- grammar2-language:grammar2/std: bracket indexing on array

arr = "a,b,c".split(",")
zz35 = arr[1]
print(zz35)
// expect: b

// -- grammar2-language:grammar2/std: array literal

zz36 = [1, 2, 3]
print(zz36)
// expect: [1, 2, 3]

// -- grammar2-language:grammar2/std: array element access via bracket

zz37 = [10, 20, 30][1]
print(zz37)
// expect: 20

// -- grammar2-language:grammar2/std: empty array

zz38 = []
print(zz38)
// expect: []

// -- grammar2-language:grammar2/std: array map method

zz39 = [1, 2, 3].map(x => x * 2).length
print(zz39)
// expect: 3

// -- grammar2-language:grammar2/std: object field access via dot

p = {x: 10, y: 20}
zz40 = p.x
print(zz40)
// expect: 10

// -- grammar2-language:grammar2/std: nested object field access

nested = {a: {b: 42}}
zz41 = nested.a.b
print(zz41)
// expect: 42

// -- grammar2-language:grammar2/std: string interpolation

name = "world"
zz42 = "hello {name}"
print(zz42)
// expect: hello world

// -- grammar2-language:grammar2/std: string interpolation with expression

zz43 = "2 + 2 = {2 + 2}"
print(zz43)
// expect: 2 + 2 = 4

// -- grammar2-language:grammar2/std: array concat method

zz44 = [1, 2].concat([3, 4]).length
print(zz44)
// expect: 4

// -- grammar2-language:grammar2/std: array filter/reduce chain

zz45 = [1, 2, 3, 4, 5].filter(x => x > 2).reduce((a, x) => a + x, 0)
print(zz45)
// expect: 12

// -- grammar2-language:grammar2/std: object with multiple fields

zz46 = {a: 1, b: 2, c: 3}.b
print(zz46)
// expect: 2

// -- grammar2-language:grammar2/std: instanceof operator

zz48 = 42 instanceof Int
print(zz48)
// expect: true

// -- grammar2-language:grammar2/std: subtypeof operator

zz49 = Type subtypeof Type
print(zz49)
// expect: true

// -- grammar2-language:grammar2/std: `and` keyword as logical and

zz50 = true and false
print(zz50)
// expect: false

// -- grammar2-language:grammar2/std: `or` keyword as logical or

zz51 = false or true
print(zz51)
// expect: true

// -- grammar2-language:grammar2/std: `of` infix accesses MultiValue component

zz52 = type of 42
print(zz52)
// expect: Int

// -- grammar2-language:grammar2/std: typed function params

add(x: Int, y: Int) => x + y
zz54 = add(3, 4)
print(zz54)
// expect: 7

// -- grammar2-language:grammar2/std: typed function return type

double(x: Int): Int => x * 2
zz55 = double(21)
print(zz55)
// expect: 42

// -- grammar2-language:grammar2/std: typed lambda (paren form)

mul = (x: Int, y: Int) => x * y
zz56 = mul(6, 7)
print(zz56)
// expect: 42

// -- grammar2-language:grammar2/std: typed lambda (single-param form)

f = x: Int => x * 2
zz57 = f(21)
print(zz57)
// expect: 42

// -- grammar2-language:grammar2/std: mixed typed and untyped functions coexist

identity(x) => x
typed(x: Int): Int => x + 1
zz60 = typed(identity(41))
print(zz60)
// expect: 42

// -- grammar2-language:grammar2/std: when with int literal match

zz61 = when 42 is 42 then 1 else 0
print(zz61)
// expect: 1

// -- grammar2-language:grammar2/std: when with int literal miss

zz62 = when 42 is 99 then 1 else 0
print(zz62)
// expect: 0

// -- grammar2-language:grammar2/std: when with wildcard

zz63 = when 42 is _ then 99 else 0
print(zz63)
// expect: 99

// -- grammar2-language:grammar2/std: when with ident binding

zz64 = when 10 is n then n + 5 else 0
print(zz64)
// expect: 15

// -- grammar2-language:grammar2/std: when resolve-first (known var matches)

known = 42
zz65 = when 42 is known then 1 else 0
print(zz65)
// expect: 1

// -- grammar2-language:grammar2/std: when multi-case (inline lines)


v = 2
m = when v
  is 1 then 10
  is 2 then 20
  is 3 then 30
zz66 = m
print(zz66)
// expect: 20

// -- grammar2-language:grammar2/std: when with structural destructuring

point = {x: 3, y: 4}
zz67 = when point is {x, y} then x + y else 0
print(zz67)
// expect: 7
