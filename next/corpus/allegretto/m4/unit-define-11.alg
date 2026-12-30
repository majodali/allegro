// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:methods: bundle conformance — drawing the bundle's symbols declares it
// end: completed
// -- types-battery:methods: bundle conformance — drawing the bundle's symbols declares it
MagMixin = Type.define({mag: (self) => self.x * self.x + self.y * self.y})
A = Type.define({x: Int, y: Int}, MagMixin)
zz1 = A subtypeof MagMixin
print(zz1)
// expect: true
