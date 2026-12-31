// The text of next/corpus/programs/tests/mixins.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// language: standard
// realises: pin:tests/mixins.alg#1
// realises: pin:tests/mixins.alg#2
// realises: pin:tests/mixins.alg#3
// realises: pin:tests/mixins.alg#4
// realises: pin:tests/mixins.alg#5
// realises: pin:tests/mixins.alg#6
// realises: pin:tests/mixins.alg#7
// realises: pin:tests/mixins.alg#8
// realises: test:grammar2-language:grammar2/std: mixins.alg runs end-to-end
// end: completed
// Method-member tests (C6.1b: the mixin surface is `define` — method-valued
// spec entries add implementations; reusable mixins are BUNDLE types drawn
// alongside other bundles)

// Basic: a method-valued spec entry on a record type
Point = Type.define({x: Int, y: Int, magnitude: (self) => self.x * self.x + self.y * self.y})
p = Point(3, 4)
print(p.magnitude()) // expect: 25
print(p.x) // expect: 3

// Multiple methods
Vec = Type.define({x: Int, y: Int, sum: (self) => self.x + self.y, diff: (self) => self.x - self.y})
v = Vec(10, 3)
print(v.sum()) // expect: 13
print(v.diff()) // expect: 7

// Method with extra args
Shape = Type.define({x: Int, y: Int, translate: (self, dx, dy) => Shape(self.x + dx, self.y + dy)})
s = Shape(1, 2)
s2 = s.translate(10, 20)
print(s2.x) // expect: 11
print(s2.y) // expect: 22

// Reusable mixin: a methods-only define mints a BUNDLE, drawn like any other
MagMixin = Type.define({mag: (self) => self.x * self.x + self.y * self.y})
A = Type.define({x: Int, y: Int}, MagMixin)
B = Type.define({x: Int, y: Int}, MagMixin)
print(A(5, 12).mag()) // expect: 169
print(B(8, 15).mag()) // expect: 289
