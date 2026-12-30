// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:methods: constructor ignores method entries (positional args are fields)
// end: completed
// -- types-battery:methods: constructor ignores method entries (positional args are fields)
Point = Type.define({x: Int, y: Int, sum: (self) => self.x + self.y})
p = Point(5, 7)
zz1 = p.sum()
print(zz1)
// expect: 12
