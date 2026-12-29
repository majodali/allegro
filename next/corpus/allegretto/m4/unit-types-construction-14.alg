// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:construct spec key: result is tagged with the defined type
// end: completed
// -- types-construction:construct spec key: result is tagged with the defined type


Point = Type.define({x: Int, y: Int, construct: (a, b) => {x: a, y: b}})
p = Point(1, 2)
zz186 = p instanceof Point
print(zz186)
// expect: true
