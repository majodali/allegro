// A case of src/test/language.ts, restated as a program that prints the type of each value: a text of
// the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). An array written out is typed by its items.
// The case named is a case of milestone 4.
// language: standard
// realises: test:language:inference: array operations
// end: completed
// -- language:inference: array operations
nums = [1, 2, 3]
print(type of nums)
// expect: Array[Int]
print(type of nums.map(x => x * 2))
// expect: Array
