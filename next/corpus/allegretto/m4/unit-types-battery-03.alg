// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:generics: bare Array annotation accepts any array
// realises: test:types-battery:interfaces: auto-named when bound to symbol
// end: completed
// -- types-battery:generics: bare Array annotation accepts any array

f(arr: Array) => arr.length
zz102 = f([1, 2, 3])
print(zz102)
// expect: 3

// -- types-battery:interfaces: auto-named when bound to symbol

Printable = Interface.define({toString: Function})
zz137 = Printable
print(zz137)
// expect: Printable
