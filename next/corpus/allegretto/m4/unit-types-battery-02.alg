// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:generics: Array[Int] type check passes for int array
// realises: test:types-battery:interpolation: multiple
// realises: test:types-battery:interfaces: accidental conformance is gone (C5.2c conscious delta)
// end: completed
// -- types-battery:generics: Array[Int] type check passes for int array

f(arr: Array[Int]) => arr[0]
zz101 = f([10, 20, 30])
print(zz101)
// expect: 10

// -- types-battery:interpolation: multiple

a = 1
b = 2
zz124 = "{a} + {b} = {a + b}"
print(zz124)
// expect: 1 + 2 = 3

// -- types-battery:interfaces: accidental conformance is gone (C5.2c conscious delta)

Printable = Interface.define({toString: Function})
zz135 = 42 instanceof Printable
print(zz135)
// expect: false
