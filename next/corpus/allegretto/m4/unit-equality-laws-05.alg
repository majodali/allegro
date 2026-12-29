// Cases of src/test/equality-laws.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E1 equality: custom `eq` in the define spec overrides the kernel
// end: completed
// -- equality-laws:E1 equality: custom `eq` in the define spec overrides the kernel

Q = Type.define({x: Int, y: Int, eq: (self, other) => self.x == other.x})
zz13 = Q(1, 2) == Q(3, 2)
print(zz13)
// expect: false
