// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:member descriptors: record type has Field descriptors
// end: completed
// -- types-battery:member descriptors: record type has Field descriptors
Animal = Type.define({name: String, age: Int})
zz1 = Animal
print(zz1)
// expect: Animal
