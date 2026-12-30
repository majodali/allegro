// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:methods: same-name method entry OVERRIDES the drawn member (C5.2b draw)
// end: completed
// -- types-battery:methods: same-name method entry OVERRIDES the drawn member (C5.2b draw)
Point = Type.define({x: Int, y: Int, toString: (self) => "point!"})
zz1 = Point(1, 2).toString()
print(zz1)
// expect: point!
