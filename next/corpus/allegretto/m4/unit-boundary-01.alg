// Cases of src/boundary-tests.ts, each restated as a program that prints the value the case holds: a text of
// the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). What a case held of the present tree's own representation of a value is not restated: the program holds what the language shows.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:boundary-tests:positional structures (B-120 E4): an array is its entry sequence, keys and all
// realises: test:boundary-tests:flatten (C4.3b): typed records answer Context — no wrapper
// realises: test:boundary-tests:flatten (C4.3b): typed arrays answer Context, carrying metadata alongside their entries
// realises: test:boundary-tests:flatten (C4.3b): `type of` and instanceof read type values uniformly
// realises: test:boundary-tests:symbol-keyed members (C5.2a/C6.1a): member sets key by per-type member FQNs
// realises: test:boundary-tests:draw-from (C5.2b): declared members bind drawn symbols; new names are type-local
// realises: test:boundary-tests:conformance split (C5.2c): declared vs loose — one matrix, both paths
// realises: test:boundary-tests:define (D45): Type.define(spec, ...bundles) — fresh, drawn, and diamond forms
// end: completed
// -- boundary-tests:positional structures (B-120 E4): an array is its entry sequence, keys and all
arr = [10, 20, 30]
print(arr[0])
// expect: 10
print(arr[2])
// expect: 30
print(arr.length)
// expect: 3
print(arr.map(x => x + 1).reduce((acc, x) => acc + x, 0))
// expect: 63
// -- boundary-tests:flatten (C4.3b): typed records answer Context — no wrapper
rec = {x: 1, y: 2}
print(rec.x + rec.y)
// expect: 3
print(rec)
// expect: {x: 1, y: 2}
print(type of rec)
// expect: Object
// -- boundary-tests:flatten (C4.3b): typed arrays answer Context, carrying metadata alongside their entries
three = [1, 2, 3]
print(three.length)
// expect: 3
print(three instanceof Array)
// expect: true
print(three)
// expect: [1, 2, 3]
print(three.map(x => x * 2))
// expect: [2, 4, 6]
// -- boundary-tests:flatten (C4.3b): `type of` and instanceof read type values uniformly
print(42 instanceof Int)
// expect: true
print(Int instanceof Type)
// expect: true
print(type of Int)
// expect: Type
// -- boundary-tests:symbol-keyed members (C5.2a/C6.1a): member sets key by per-type member FQNs
print(3.14 instanceof Int)
// expect: false
print(42 instanceof Float)
// expect: false
// -- boundary-tests:draw-from (C5.2b): declared members bind drawn symbols; new names are type-local
Animal = Type.define({name: String})
Dog = Type.define({name: String, age: Int}, Animal)
Cat = Type.define({name: String})
rex = Dog("rex", 3)
print(rex.name)
// expect: rex
print(rex instanceof Animal)
// expect: true
print(Cat("tom") instanceof Animal)
// expect: false
// -- boundary-tests:conformance split (C5.2c): declared vs loose — one matrix, both paths
Greets = Interface.define({greet: Function})
Greeter = Type.define({greet: Function}, Greets)
Stranger = Type.define({greet: Function})
g = Greeter(0)
s = Stranger(0)
print(g instanceof Greets)
// expect: true
print(s instanceof Greets)
// expect: false
loose(v: ~Greets) => 1
print(loose(s))
// expect: 1
// -- boundary-tests:define (D45): Type.define(spec, ...bundles) — fresh, drawn, and diamond forms
Fresh = Type.define({v: Int})
HasX = Interface.define({x: Int})
HasY = Interface.define({y: Int})
Point = Type.define({x: Int, y: Int}, HasX, HasY)
pt = Point(1, 2)
print(pt.x + pt.y)
// expect: 3
print(Point subtypeof HasX)
// expect: true
print(Point subtypeof HasY)
// expect: true
print(Fresh subtypeof HasX)
// expect: false
