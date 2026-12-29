// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:binding type: x: String = hello
// realises: test:types-construction:when: multi-case with wildcard
// realises: test:types-construction:define: structural type
// end: completed
// -- types-construction:binding type: x: String = hello

x: String = "hello"
zz142 = x
print(zz142)
// expect: hello

// -- types-construction:when: multi-case with wildcard


v = 99
zz153 = when v
  is 1 then 10
  is _ then 0
print(zz153)
// expect: 0

// -- types-construction:define: structural type


Pair = Type.define({a: Int, b: Int})
p = Pair(1, 2)
zz185 = p.a
print(zz185)
// expect: 1
