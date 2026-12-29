// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: nested structures recurse through the protocol
// end: completed
// -- equality-laws:E1 equality: nested structures recurse through the protocol
zz1 = [[1,2],[3]] == [[1,2],[3]]
print(zz1)
// expect: true

zz2 = [[1,2],[3]] == [[1,2],[4]]
print(zz2)
// expect: false

zz3 = {a: {b: [1,2]}} == {a: {b: [1,2]}}
print(zz3)
// expect: true

zz4 = {a: {b: [1,2]}} == {a: {b: [1,3]}}
print(zz4)
// expect: false
