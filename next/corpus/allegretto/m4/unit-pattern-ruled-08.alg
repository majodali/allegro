// A case of src/test/types-construction.ts, restated as a program: a text of the standard language, read by the engine
// in the usual configuration (next/ext/standard/configuration.ts). A pattern by place asks the type's invert, and Object has none (ruled 2026-12-29).
// The case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: type destruct — multi-case objects
// end: refuted: no invert on Object
v = {x: 10, y: 20}
r = when v
  is {z} then z
  is Object(x, y) then x * y
  is _ then 0
print(r)
