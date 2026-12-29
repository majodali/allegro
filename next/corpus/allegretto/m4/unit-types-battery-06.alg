// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:Any: type annotation accepts any value
// end: completed
// -- types-battery:Any: type annotation accepts any value

f(x: Any) => x
zz106 = f("hello")
print(zz106)
// expect: hello
