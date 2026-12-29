// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:Any: bare Array annotation is Array[Any]
// end: completed
// -- types-battery:Any: bare Array annotation is Array[Any]

f(arr: Array) => arr[0]
zz109 = f([42])
print(zz109)
// expect: 42
