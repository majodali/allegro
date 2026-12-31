// The text of next/corpus/programs/tests/typed-types.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// language: standard
// realises: pin:tests/typed-types.alg#1
// realises: pin:tests/typed-types.alg#2
// realises: pin:tests/typed-types.alg#3
// realises: pin:tests/typed-types.alg#4
// realises: pin:tests/typed-types.alg#5
// realises: pin:tests/typed-types.alg#6
// realises: pin:tests/typed-types.alg#7
// realises: pin:tests/typed-types.alg#8
// realises: pin:tests/typed-types.alg#9
// realises: test:grammar2-language:grammar2/std: typed-types.alg runs end-to-end
// end: completed
// Types are typed values — they carry type information

// Built-in types are instances of Type
print(Int instanceof Type) // expect: true
print(String instanceof Type) // expect: true
print(Bool instanceof Type) // expect: true

// Meta-types have their own types
print(Type instanceof Type) // expect: true

// User-defined types are typed
Point = Type.define({x: Int, y: Int})
print(Point instanceof Type) // expect: true

// Interfaces are structural (Type)
Printable = Interface.define({toString: Function})
print(Printable instanceof Type) // expect: true

// Regular values still work
print(42 instanceof Int) // expect: true
print("hello" instanceof String) // expect: true

// C5.2c: interface conformance is DECLARED (symbol identity) — Int never
// drew Printable's toString symbol, so the accidental match is gone.
print(42 instanceof Printable) // expect: false
