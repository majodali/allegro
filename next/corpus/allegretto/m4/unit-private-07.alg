// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A type that draws a type does not receive its private members.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: a foreign type cannot draw a bundle's private member; privates never propagate
// end: refuted: no member calc on User
Helpers = Type.define({calc: private((self) => 1), pub: (self) => 2})
User = Type.define({x: Int}, Helpers)
print(User(9).calc())
