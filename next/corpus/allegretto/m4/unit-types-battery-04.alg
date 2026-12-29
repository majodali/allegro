// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:generics: type_apply memoization
// end: completed
// -- types-battery:generics: type_apply memoization


f(a: Array[Int]) => a.length
g(b: Array[Int]) => b[0]
zz103 = f([1, 2, 3]) + g([10, 20])
print(zz103)
// expect: 13
