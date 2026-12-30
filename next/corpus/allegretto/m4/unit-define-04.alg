// A case of src/test/types-battery.ts, restated: the type is defined with no `Int` after its spec, since a type
// with fields cannot draw `Int` (ruled 2026-12-30). A text of the standard language, read by the engine in the
// usual configuration (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:interfaces: parent member inheritance
// end: completed
// -- types-battery:interfaces: parent member inheritance
WithExtra = Interface.define({extra: Int})
zz1 = WithExtra
print(zz1)
// expect: WithExtra
