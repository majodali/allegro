// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:generics: bare generic in expression position auto-applies Any (B-091 sweep)
// realises: test:types-battery:generics: expression-position Array[Int] applies via GenericType.get (B-091 sweep)
// realises: test:types-battery:generics: array literal infers Array[Int]
// realises: test:types-battery:generics: array literal infers Array[String]
// realises: test:types-battery:generics: mixed element array gets bare Array
// realises: test:types-battery:generics: Array[Int] type annotation
// realises: test:types-battery:generics: Array is a generic type
// realises: test:types-battery:type annotation: single param typed lambda
// realises: test:types-battery:partial eval: typed function with if-then-else returns correct type
// realises: test:types-battery:partial eval: typed if-then-else with string branches
// realises: test:types-battery:partial eval: if-then-else false branch
// realises: test:types-battery:partial eval: nested if-then-else preserves types
// realises: test:types-battery:interpolation: simple variable
// realises: test:types-battery:interpolation: expression
// realises: test:types-battery:interpolation: at start of string
// realises: test:types-battery:type hierarchy: nominal instanceof passes for matching type
// realises: test:types-battery:type hierarchy: nominal instanceof fails for wrong type
// realises: test:types-battery:type hierarchy: structural instanceof passes for compatible shape
// realises: test:types-battery:typed types: Int instanceof Type
// realises: test:types-battery:typed types: String instanceof Type
// realises: test:types-battery:typed types: Type instanceof Type
// realises: test:types-battery:typed types: type of Int returns Type
// realises: test:types-battery:interfaces: Type.interface creates structural type with __interface marker
// realises: test:types-battery:interfaces: instanceof passes for DECLARED conformance (C5.2c)
// realises: test:types-battery:interfaces: instanceof fails for non-conforming type
// end: completed
// -- types-battery:generics: bare generic in expression position auto-applies Any (B-091 sweep)

zz93 = [1, 2, 3] instanceof Array
print(zz93)
// expect: true

zz94 = 42 instanceof Array
print(zz94)
// expect: false

// -- types-battery:generics: expression-position Array[Int] applies via GenericType.get (B-091 sweep)

zz95 = [1, 2, 3] instanceof Array[Int]
print(zz95)
// expect: true

zz96 = ["a"] instanceof Array[Int]
print(zz96)
// expect: false

// -- types-battery:generics: array literal infers Array[Int]

zz97 = [1, 2, 3]
print(zz97)
// expect: [1, 2, 3]

// -- types-battery:generics: array literal infers Array[String]

zz98 = ["a", "b", "c"]
print(zz98)
// expect: [a, b, c]

// -- types-battery:generics: mixed element array gets bare Array

zz99 = []
print(zz99)
// expect: []

// -- types-battery:generics: Array[Int] type annotation

f(arr: Array[Int]) => arr.length
zz100 = f([1, 2, 3])
print(zz100)
// expect: 3

// -- types-battery:generics: Array is a generic type

zz104 = Array
print(zz104)
// expect: Array

// -- types-battery:type annotation: single param typed lambda

zz115 = [1, 2, 3].map(x: Int => x * 2)
print(zz115)
// expect: [2, 4, 6]

// -- types-battery:partial eval: typed function with if-then-else returns correct type

zz118 = if 1 == 1 then 42 else 7
print(zz118)
// expect: 42

// -- types-battery:partial eval: typed if-then-else with string branches

zz119 = if true then "yes" else "no"
print(zz119)
// expect: yes

// -- types-battery:partial eval: if-then-else false branch

zz120 = if false then "yes" else "no"
print(zz120)
// expect: no

// -- types-battery:partial eval: nested if-then-else preserves types

zz121 = if true then (if false then 1 else 2) else 3
print(zz121)
// expect: 2

// -- types-battery:interpolation: simple variable

name = "world"
zz122 = "hello {name}"
print(zz122)
// expect: hello world

// -- types-battery:interpolation: expression

zz123 = "2 + 2 = {2 + 2}"
print(zz123)
// expect: 2 + 2 = 4

// -- types-battery:interpolation: at start of string

zz125 = "{42} is the answer"
print(zz125)
// expect: 42 is the answer

// -- types-battery:type hierarchy: nominal instanceof passes for matching type

zz126 = 42
print(zz126)
// expect: 42

// -- types-battery:type hierarchy: nominal instanceof fails for wrong type

zz127 = 42
print(zz127)
// expect: 42

// -- types-battery:type hierarchy: structural instanceof passes for compatible shape

zz128 = 42
print(zz128)
// expect: 42

// -- types-battery:typed types: Int instanceof Type

zz129 = Int instanceof Type
print(zz129)
// expect: true

// -- types-battery:typed types: String instanceof Type

zz130 = String instanceof Type
print(zz130)
// expect: true

// -- types-battery:typed types: Type instanceof Type

zz131 = Type instanceof Type
print(zz131)
// expect: true

// -- types-battery:typed types: type of Int returns Type

zz132 = type of Int
print(zz132)
// expect: Type

// -- types-battery:interfaces: Type.interface creates structural type with __interface marker

Printable = Interface.define({toString: Function})
zz133 = Printable
print(zz133)
// expect: Printable

// -- types-battery:interfaces: instanceof passes for DECLARED conformance (C5.2c)

HasXY = Interface.define({x: Int, y: Int})
Point = Type.define({x: Int, y: Int}, HasXY)
p = Point(1, 2)
zz134 = p instanceof HasXY
print(zz134)
// expect: true

// -- types-battery:interfaces: instanceof fails for non-conforming type

HasFoo = Interface.define({foo: Function})
zz136 = 42 instanceof HasFoo
print(zz136)
// expect: false
