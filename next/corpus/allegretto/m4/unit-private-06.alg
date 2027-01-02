// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A type may not write a member under the name of a private member of a type it draws.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: a foreign type cannot draw a bundle's private member; privates never propagate
// end: refuted: calc is private to Helpers
Helpers = Type.define({calc: private((self) => 1), pub: (self) => 2})
User = Type.define({x: Int, calc: (self) => 3}, Helpers)
print(User(1))
