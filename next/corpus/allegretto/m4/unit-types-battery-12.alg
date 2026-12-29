// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:type annotation: return type correct
// end: completed
// -- types-battery:type annotation: return type correct

f(x: Int): Int => x + 1
zz112 = f(5)
print(zz112)
// expect: 6
