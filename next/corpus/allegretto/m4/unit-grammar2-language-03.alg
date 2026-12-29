// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: binding type annotation
// realises: test:grammar2-language:grammar2/std: array literal spread across lines
// end: completed
// -- grammar2-language:grammar2/std: binding type annotation

x: Int = 42
zz58 = x
print(zz58)
// expect: 42

// -- grammar2-language:grammar2/std: array literal spread across lines

arr = [
  1,
  2,
  3
]
zz72 = arr.length
print(zz72)
// expect: 3
