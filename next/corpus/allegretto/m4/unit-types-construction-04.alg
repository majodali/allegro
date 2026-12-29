// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:binding type: used in expression
// end: completed
// -- types-construction:binding type: used in expression

x: Int = 5
y: Int = 10
zz143 = x + y
print(zz143)
// expect: 15
