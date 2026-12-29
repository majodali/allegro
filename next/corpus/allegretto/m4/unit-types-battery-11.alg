// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:type annotation: multiple typed params
// end: completed
// -- types-battery:type annotation: multiple typed params

f(x: Int, y: Int) => x + y
zz111 = f(3, 4)
print(zz111)
// expect: 7
