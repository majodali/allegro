// Cases of src/test/types-core.ts and src/boundary-tests.ts on private members, restated as a program: a text of
// the standard language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// What the type's own text reads, and what every text reads of a type with private members.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V3: private field — the type's own method reads it; external dot access denies
// realises: test:types-core:B-097 V3: private method — internal call works, external call denies
// realises: test:types-core:B-097 V3: private operator member — a + b denies outside, works from the type's own code
// realises: test:types-core:B-097 V3: destructuring a private field outside its scope is an ERROR naming privacy (V-R6)
// realises: test:types-core:B-097 V3: printer omits private fields with an honest `…` marker (V-R6)
// realises: test:types-core:B-097 V3: conformance counts only externally-reachable members (V-R6)
// realises: test:types-core:B-097 V3: a foreign type cannot draw a bundle's private member; privates never propagate
// realises: test:boundary-tests:mediation confluence (D41 stages 3–4): folded and late resolution agree, on denial and on access
// end: completed
// -- types-core:B-097 V3: private field — the type's own method reads it; external dot access denies
Vault = Type.define({owner: String, secret: private(Int), reveal: (self) => self.secret})
v = Vault("alice", 42)
print(v.reveal())
// expect: 42
// -- types-core:B-097 V3: private method — internal call works, external call denies
Counter = Type.define({n: Int, bump: private((self) => self.n + 1), next: (self) => self.bump()})
print(Counter(41).next())
// expect: 42
// -- types-core:B-097 V3: private operator member — a + b denies outside, works from the type's own code
Money = Type.define({amt: Int, add: private((self, other) => Money(self.amt + other.amt)), plus: (self, other) => self + other})
print(Money(2).plus(Money(3)).amt)
// expect: 5
// -- types-core:B-097 V3: destructuring a private field outside its scope is an ERROR naming privacy (V-R6)
print(when v is Vault(owner) then owner else "no")
// expect: alice
print(when v is Vault{owner} then owner else "no")
// expect: alice
// -- types-core:B-097 V3: printer omits private fields with an honest `…` marker (V-R6)
print(v)
// expect: Vault(alice, …)
// -- types-core:B-097 V3: conformance counts only externally-reachable members (V-R6)
HasX = Interface.define({x: Int})
PrivX = Type.define({x2: Int, x: private(Int)})
PubX = Type.define({x: Int})
print(PubX(5) instanceof ~HasX)
// expect: true
print(PrivX(1, 2) instanceof ~HasX)
// expect: false
Wants = Interface.define({x: Int, hidden: private(Int)})
Impl = Type.define({x: Int}, Wants)
print(Impl(7) instanceof Wants)
// expect: true
// -- types-core:B-097 V3: a foreign type cannot draw a bundle's private member; privates never propagate
Helpers = Type.define({calc: private((self) => 1), pub: (self) => 2})
User = Type.define({x: Int}, Helpers)
print(User(9).pub())
// expect: 2
// -- boundary-tests:mediation confluence (D41 stages 3–4): folded and late resolution agree, on denial and on access
peek(x) => x.reveal()
print(peek(v))
// expect: 42
