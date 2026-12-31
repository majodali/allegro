// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A private member takes a name that nothing drawn has.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: declaring a private member that shadows a drawn member is a define-time error
// end: refuted: cannot declare tag private: Base holds it
Base = Type.define({tag: (self) => 1})
Shadow = Type.define({x: Int, tag: private(Int)}, Base)
print(Shadow(1, 2))
