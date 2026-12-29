// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:type annotation: typed param correct type passes
// end: completed
// -- types-battery:type annotation: typed param correct type passes

f(x: Int) => x + 1
zz110 = f(5)
print(zz110)
// expect: 6
