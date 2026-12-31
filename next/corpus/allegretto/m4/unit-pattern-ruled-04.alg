// A case of src/test/types-construction.ts, restated as a program: a text of the standard language, read by the engine
// in the usual configuration (next/ext/standard/configuration.ts). An entry of a shape written with a pattern binds the pattern's names only (ruled 2026-12-29).
// The case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: struct destruct — sub-pattern binding uses field name
// end: refused: the name x is bound nowhere in the text
p = {x: 10, y: 20}
print(when p is {x: a, y: b} then x * y else 0)
