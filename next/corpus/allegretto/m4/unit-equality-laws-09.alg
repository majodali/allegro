// Cases of src/test/equality-laws.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: type values compare by identity
// end: completed
// -- equality-laws:E1 equality: type values compare by identity

t1 = type of [1,2]
t2 = type of [3,4]
zz21 = t1 == t2
print(zz21)
// expect: true
