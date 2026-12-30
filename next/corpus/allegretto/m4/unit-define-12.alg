// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:methods: method with extra args
// end: completed
// -- types-battery:methods: method with extra args
Point = Type.define({x: Int, y: Int, translate: (self, dx, dy) => Point(self.x + dx, self.y + dy)})
p = Point(1, 2)
q = p.translate(10, 20)
zz1 = q.x + q.y
print(zz1)
// expect: 33
