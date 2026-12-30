// Cases whose programs print, each restated as written with what it prints as the pin:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:language:B-153: forward references and mutual recursion still resolve
// realises: test:types-battery:UntypedFunction: wrapped primitives are still callable
// realises: test:types-construction:none: print
// end: completed
// -- language:B-153: forward references and mutual recursion still resolve
a = b + 1
b = 2
ev(n: Int): Bool => if n == 0 then true else od(n - 1)
od(n: Int): Bool => if n == 0 then false else ev(n - 1)
print(a)
// expect: 3
print(ev(10))
// expect: true

// -- types-battery:UntypedFunction: wrapped primitives are still callable
print(42)
// expect: 42

// -- types-construction:none: print
print(none)
// expect: none
