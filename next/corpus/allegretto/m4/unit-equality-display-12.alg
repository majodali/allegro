// A case of src/test/grammar2-language.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: `error expr` creates an error value
// end: completed
// -- grammar2-language:grammar2/std: `error expr` creates an error value
zz1 = error "something broke"
print(zz1)
// expect: error(something broke)
