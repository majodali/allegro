// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:type annotation: lambda with return type
// end: completed
// -- types-battery:type annotation: lambda with return type

f = (x: Int): Int => x + 1
zz114 = f(5)
print(zz114)
// expect: 6
