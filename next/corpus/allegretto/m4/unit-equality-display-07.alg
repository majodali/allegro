// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: kernel lawfulness empirical shadow (refl/sym/trans)
// end: completed
// -- equality-laws:E1 equality: kernel lawfulness empirical shadow (refl/sym/trans)
zz1 = 1
print(zz1)
// expect: 1

zz2 = 2
print(zz2)
// expect: 2

zz3 = 1.5
print(zz3)
// expect: 1.5

zz4 = "a"
print(zz4)
// expect: a

zz5 = "b"
print(zz5)
// expect: b

zz6 = true
print(zz6)
// expect: true

zz7 = false
print(zz7)
// expect: false

zz8 = none
print(zz8)
// expect: none

zz9 = [1,2]
print(zz9)
// expect: [1, 2]

zz10 = [1,2]
print(zz10)
// expect: [1, 2]

zz11 = [2,1]
print(zz11)
// expect: [2, 1]

zz12 = [[1],[2]]
print(zz12)
// expect: [[1], [2]]

zz13 = {x: 1}
print(zz13)
// expect: {x: 1}

zz14 = {x: 1}
print(zz14)
// expect: {x: 1}

zz15 = {x: 2}
print(zz15)
// expect: {x: 2}

zz16 = {a: {b: [1,2]}}
print(zz16)
// expect: {a: {b: [1, 2]}}

zz17 = {a: {b: [1,2]}}
print(zz17)
// expect: {a: {b: [1, 2]}}
