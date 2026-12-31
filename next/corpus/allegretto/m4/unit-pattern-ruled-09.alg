// A case of src/test/grammar2-language.ts, restated as a program: a text of the standard language, read by the engine
// in the usual configuration (next/ext/standard/configuration.ts). A pattern by place asks the type's invert, and Object has none (ruled 2026-12-29).
// The case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: when with type destructuring
// end: refuted: no invert on Object
obj = {width: 5, height: 10}
print(when obj is Object(width, height) then width * height else 0)
