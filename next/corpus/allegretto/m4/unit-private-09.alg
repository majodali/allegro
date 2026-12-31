// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A function a program writes is no key: the read is refused as any other.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:boundary-tests:evidence non-fabrication: user closures grant nothing — kernel mediation reads the context, not a capsule
// end: refuted: secret is private to Vault
Vault = Type.define({secret: private(Int)})
fake_capsule = name => true
v = Vault(42)
print(v.secret)
