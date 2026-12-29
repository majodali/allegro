// Cases of src/test/grammar2-language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:grammar2-language:grammar2/std: array of objects with .map on field
// realises: test:grammar2-language:grammar2/std: `error of x` extracts error component
// realises: test:grammar2-language:grammar2/std: generic type annotation Array[Int]
// realises: test:grammar2-language:grammar2/std: when with guard
// realises: test:grammar2-language:grammar2/std: export function declaration
// end: completed
// -- grammar2-language:grammar2/std: array of objects with .map on field

people = [{name: "Alice", age: 30}, {name: "Bob", age: 25}]
zz47 = people.map(p => p.name).length
print(zz47)
// expect: 2

// -- grammar2-language:grammar2/std: `error of x` extracts error component

x = error "boom"
zz53 = error of x
print(zz53)
// expect: boom

// -- grammar2-language:grammar2/std: generic type annotation Array[Int]

head(arr: Array[Int]): Int => arr[0]
zz59 = head([10, 20, 30])
print(zz59)
// expect: 10

// -- grammar2-language:grammar2/std: when with guard

zz68 = when 5 is n and n > 0 then n * 2 else 0
print(zz68)
// expect: 10

// -- grammar2-language:grammar2/std: export function declaration

export double(n: Int): Int => n * 2
zz71 = double(21)
print(zz71)
// expect: 42
