// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A private field read by a text that is not the type's own is refused.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: private field — the type's own method reads it; external dot access denies
// realises: test:boundary-tests:mediation confluence (D41 stages 3–4): folded and late resolution agree, on denial and on access
// end: refuted: secret is private to Vault
Vault = Type.define({owner: String, secret: private(Int), reveal: (self) => self.secret})
v = Vault("alice", 42)
print(v.secret)
