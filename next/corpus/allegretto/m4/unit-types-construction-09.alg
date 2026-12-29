// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: struct destruct — multi-case
// end: completed
// -- types-construction:when: struct destruct — multi-case


p = {x: 5, y: 10}
zz162 = when p
  is {z} then z
  is {x, y} then x + y
  is _ then 0
print(zz162)
// expect: 15
