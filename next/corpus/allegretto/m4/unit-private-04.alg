// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A sign whose method is private, applied by a text that is not the type's own, is refused.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: private operator member — a + b denies outside, works from the type's own code
// end: refuted: add is private to Money
Money = Type.define({amt: Int, add: private((self, other) => Money(self.amt + other.amt))})
print(Money(2) + Money(3))
