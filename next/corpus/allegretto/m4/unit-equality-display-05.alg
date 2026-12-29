// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: object field-wise equality
// end: completed
// -- equality-laws:E1 equality: object field-wise equality
zz1 = {x: 1} == {x: 1}
print(zz1)
// expect: true

zz2 = {x: 1} == {x: 2}
print(zz2)
// expect: false

zz3 = {x: 1} == {y: 1}
print(zz3)
// expect: false

zz4 = {x: 1, y: 2} == {x: 1}
print(zz4)
// expect: false
