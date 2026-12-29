// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:define: auto-naming propagates to instances
// end: completed
// -- types-construction:define: auto-naming propagates to instances


Point = Type.define({x: Int, y: Int})
p = Point(1, 2)
zz184 = type of p
print(zz184)
// expect: Point
