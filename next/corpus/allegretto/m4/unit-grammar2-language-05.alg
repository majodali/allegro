// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: export binding wraps value
// end: completed
// -- grammar2-language:grammar2/std: export binding wraps value

export x = 42
zz70 = x
print(zz70)
// expect: 42
