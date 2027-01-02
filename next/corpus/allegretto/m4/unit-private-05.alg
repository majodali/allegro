// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A pattern that asks a private member by name is refused and names the type.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: destructuring a private field outside its scope is an ERROR naming privacy (V-R6)
// end: refuted: secret is private to Vault
Vault = Type.define({owner: String, secret: private(Int), reveal: (self) => self.secret})
v = Vault("alice", 42)
print(when v is Vault{owner, secret} then owner else "no")
