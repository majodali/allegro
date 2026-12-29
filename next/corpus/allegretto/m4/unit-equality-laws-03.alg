// Cases of src/test/equality-laws.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: record instances compare structurally
// end: completed
// -- equality-laws:E1 equality: record instances compare structurally

P = Type.define({x: Int, y: Int})
zz11 = P(1,2) != P(1,2)
print(zz11)
// expect: false
