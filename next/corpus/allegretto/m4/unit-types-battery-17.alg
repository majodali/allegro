// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:interfaces: ~T is the loose duck-typing path (C5.2c)
// end: completed
// -- types-battery:interfaces: ~T is the loose duck-typing path (C5.2c)

Sized = Interface.define({length: Int})
zz138 = "hello" instanceof Sized
print(zz138)
// expect: false
