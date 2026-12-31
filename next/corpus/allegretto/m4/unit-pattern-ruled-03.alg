// A case of src/test/language.ts, restated as a program: a text of the standard language, read by the engine
// in the usual configuration (next/ext/standard/configuration.ts). An entry of a shape written with a pattern binds the pattern's names only (ruled 2026-12-29).
// The case named is a case of milestone 4.
// language: standard
// realises: test:language:nested: binding sub-pattern uses field name
// end: refused: the name x is bound nowhere in the text
print(when {x: 42} is {x: val} then x + 1 else 0)
