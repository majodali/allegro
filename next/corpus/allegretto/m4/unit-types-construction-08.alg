// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: struct destruct — field missing → no match
// end: completed
// -- types-construction:when: struct destruct — field missing → no match

p = {x: 10}
zz161 = when p is {x, y} then x + y else 99
print(zz161)
// expect: 99
