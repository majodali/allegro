// Cases of src/test/types-battery.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-battery:Any: Array[Int] rejects Array[String]
// end: refuted: a claim that is not true
// -- types-battery:Any: Array[Int] rejects Array[String]
f(arr: Array[Int]) => arr[0]
f(["hello"])
