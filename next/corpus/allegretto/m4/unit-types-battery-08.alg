// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:Any: Array[Any] accepts any element type
// end: completed
// -- types-battery:Any: Array[Any] accepts any element type

f(arr: Array[Any]) => arr.length
zz108 = f([1, 2, 3])
print(zz108)
// expect: 3
