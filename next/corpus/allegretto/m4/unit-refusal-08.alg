// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:define: wrong arg count throws
// end: refuted: Point takes 2 argument(s), and 1 are written
// -- types-construction:define: wrong arg count throws

Point = Type.define({x: Int, y: Int})
Point(10)
