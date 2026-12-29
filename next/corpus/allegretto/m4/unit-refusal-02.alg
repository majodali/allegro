// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: union type annotation is rejected (B-104 c2)
// end: refused: no reading at 517
// -- grammar2-language:grammar2/std: union type annotation is rejected (B-104 c2)
f(x: Int | String) => x
f(42)
