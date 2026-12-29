// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:binding type: x: Int = 42
// realises: test:types-construction:when: multi-case with binding fallthrough
// realises: test:types-construction:when: struct destruct — single field
// end: completed
// -- types-construction:binding type: x: Int = 42

x: Int = 42
zz141 = x
print(zz141)
// expect: 42

// -- types-construction:when: multi-case with binding fallthrough


v = 99
zz152 = when v
  is 1 then 10
  is 2 then 20
  is other then other + 1
print(zz152)
// expect: 100

// -- types-construction:when: struct destruct — single field

p = {name: "hello"}
zz163 = when p is {name} then name else "none"
print(zz163)
// expect: hello
