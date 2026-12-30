// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:member descriptors: record field access via type_dispatch works
// end: completed
// -- types-battery:member descriptors: record field access via type_dispatch works
Point = Type.define({x: Int, y: Int})
p = Point(3, 4)
zz1 = p.x + p.y
print(zz1)
// expect: 7
