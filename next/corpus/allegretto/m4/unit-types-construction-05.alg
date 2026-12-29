// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: resolve-first — known var matches its value
// end: completed
// -- types-construction:when: resolve-first — known var matches its value

x = 42
zz149 = when 42 is x then 1 else 0
print(zz149)
// expect: 1
