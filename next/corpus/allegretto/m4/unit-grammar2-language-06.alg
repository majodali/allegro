// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: recursive multi-line function (arrays.alg idiom)
// end: completed
// -- grammar2-language:grammar2/std: recursive multi-line function (arrays.alg idiom)


myMap(arr, f) =>
  if arr.length == 0
    then []
    else [f(arr[0])].concat(myMap(arr.slice(1), f))

zz73 = myMap([1, 2, 3], x => x * 10).length
print(zz73)
// expect: 3
