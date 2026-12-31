// Cases of src/boundary-tests.ts, each restated as a program that prints the value the case holds: a text of
// the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). A pattern that is a type's name compares the value with the type itself, and `T{}` asks the type of the value (docs/book/standard/types.md, section 14): the first print of each case shows the one, the second the other.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:boundary-tests:knowledge bounds (C3.2): `when … is T` narrows — both subject forms; else arm keeps the bound
// realises: test:boundary-tests:knowledge bounds (C3.2): boundary crossing resets occurrence knowledge
// end: completed
Animal = Type.define({legs: Int})
Dog = Type.define({legs: Int, tricks: Int}, Animal)
// -- boundary-tests:knowledge bounds (C3.2): `when … is T` narrows — both subject forms; else arm keeps the bound
mk(): Animal => Dog(2, 3)
a = mk()
print(when a is Dog then a.tricks else 0 - 1)
// expect: -1
print(when a is Dog{} then a.tricks else 0 - 1)
// expect: 3
g(b: Animal): Int => when b is Dog{} then b.tricks else 0 - 1
print(g(Dog(4, 9)))
// expect: 9
// -- boundary-tests:knowledge bounds (C3.2): boundary crossing resets occurrence knowledge
tc(d: Dog): Int => d.tricks
via(c: Animal): Int => when c is Dog{} then tc(c) else 0 - 1
print(via(Dog(4, 5)))
// expect: 5
