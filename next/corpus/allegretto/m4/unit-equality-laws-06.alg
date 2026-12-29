// Cases of src/test/equality-laws.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: cross-shape scalars with no coercion are simply false
// realises: test:equality-laws:E1 equality: none keeps identity semantics
// end: completed
// -- equality-laws:E1 equality: cross-shape scalars with no coercion are simply false

zz14 = "a" == 1
print(zz14)
// expect: false

zz15 = true == 1
print(zz15)
// expect: false

zz16 = true == true
print(zz16)
// expect: true

// -- equality-laws:E1 equality: none keeps identity semantics

zz17 = none == none
print(zz17)
// expect: true

zz18 = none == 5
print(zz18)
// expect: false
