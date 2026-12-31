// The text of next/corpus/programs/tests/generics.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// language: standard
// realises: pin:tests/generics.alg#1
// realises: pin:tests/generics.alg#2
// realises: pin:tests/generics.alg#3
// realises: pin:tests/generics.alg#4
// realises: pin:tests/generics.alg#5
// realises: pin:tests/generics.alg#6
// realises: pin:tests/generics.alg#7
// realises: test:grammar2-language:grammar2/std: generics.alg runs end-to-end
// realises: test:types-core:file: generics.alg
// end: completed
// Allegro Standard - Generics Tests

// Array[Int] type annotation
sum(arr: Array[Int]): Int => arr.reduce((a: Int, x: Int) => a + x, 0)
print(sum([1, 2, 3, 4, 5]))
// expect: 15

// Bare Array annotation
len(arr: Array) => arr.length
print(len([10, 20, 30]))
// expect: 3

// Array[Int] with map
doubled = [1, 2, 3].map(x => x * 2)
print(doubled[0])
// expect: 2
print(doubled[2])
// expect: 6

// Array[String] with filter
names = ["alice", "bob", "charlie", "dave"]
long_names = names.filter(n => n.length > 3)
print(long_names.length)
// expect: 3

// Nested: array of arrays
matrix = [[1, 2], [3, 4]]
print(matrix[0][1])
// expect: 2

print(matrix[1][0])
// expect: 3
