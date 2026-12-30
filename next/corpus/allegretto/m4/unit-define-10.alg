// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:methods: reusable mixin is a BUNDLE — methods-only define, drawn like any bundle
// end: completed
// -- types-battery:methods: reusable mixin is a BUNDLE — methods-only define, drawn like any bundle
MagMixin = Type.define({mag: (self) => self.x * self.x + self.y * self.y})
A = Type.define({x: Int, y: Int}, MagMixin)
B = Type.define({x: Int, y: Int}, MagMixin)
zz1 = A(3, 4).mag() + B(5, 12).mag()
print(zz1)
// expect: 194
