// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:define: create nominal record type
// end: completed
// -- types-construction:define: create nominal record type


Point = Type.define({x: Int, y: Int})
p = Point(10, 20)
zz181 = p.x
print(zz181)
// expect: 10
