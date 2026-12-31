// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A private method called by a text that is not the type's own is refused.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: private method — internal call works, external call denies
// end: refuted: bump is private to Counter
Counter = Type.define({n: Int, bump: private((self) => self.n + 1)})
print(Counter(41).bump())
