// Cases of src/test/grammar2-language.ts and src/test/types-battery.ts, each restated as a program that
// prints the value the case holds: a text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: escaped braces in string
// realises: test:types-battery:interpolation: escaped brace
// end: completed
// -- grammar2-language:grammar2/std: escaped braces in string
print("\{literal\}")
// expect: {literal}
// -- types-battery:interpolation: escaped brace
print("use \{braces\}")
// expect: use {braces}
