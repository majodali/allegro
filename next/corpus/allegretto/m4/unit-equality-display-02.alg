// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: != is the derived negation
// end: completed
// -- equality-laws:E1 equality: != is the derived negation
zz1 = [1,2] != [1,2]
print(zz1)
// expect: false

zz2 = [1,2] != [1,3]
print(zz2)
// expect: true
