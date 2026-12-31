// Cases of src/test/language.ts, types-battery.ts, evaluator.ts and effects.ts, each restated as a program that prints the value the case holds: a text of
// the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Where a case read the type a compilation reported for a binding or a function, the program prints the type of the value.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:language:inference: literal binding has inferred type
// realises: test:language:inference: string binding has inferred type
// realises: test:language:inference: expression binding type propagates
// realises: test:language:inference: untyped function called with typed arg — result typed
// realises: test:language:inference: cross-function type propagation
// realises: test:language:inference: recursive function return type
// realises: test:language:inference: polymorphic — Int call site
// realises: test:language:inference: polymorphic — String call site
// realises: test:language:inference: object type
// realises: test:language:inference: bool from comparison
// realises: test:language:inference: custom type
// realises: test:language:inference: none
// realises: test:types-battery:compile: infer return type Int from arithmetic body
// realises: test:types-battery:compile: infer return type String from concat body
// realises: test:types-battery:compile: infer return type from if-then-else branches
// realises: test:evaluator:B-172 C1 evaluator: Rule 1 — unfolding infers a return type through an untyped helper
// realises: test:effects:Stage F3a: print inside a function body does NOT fire at compile time
// end: completed
// -- language:inference: literal binding has inferred type
x = 42
print(type of x)
// expect: Int
// -- language:inference: string binding has inferred type
s = "hello"
print(type of s)
// expect: String
// -- language:inference: expression binding type propagates
sum = 3 + 4
print(type of sum)
// expect: Int
// -- language:inference: untyped function called with typed arg — result typed
f(a) => a + 1
print(type of f(5))
// expect: Int
// -- language:inference: cross-function type propagation
double(a) => a * 2
wrap(n) => double(n) + 1
print(type of wrap(5))
// expect: Int
// -- language:inference: recursive function return type
factorial(n) => if n == 0 then 1 else n * factorial(n - 1)
print(type of factorial(5))
// expect: Int
// -- language:inference: polymorphic — Int call site
twice(a) => a + a
print(type of twice(5))
// expect: Int
// -- language:inference: polymorphic — String call site
again(a) => a + a
print(type of again("hi"))
// expect: String
// -- language:inference: object type
p = {x: 1, y: 2}
print(type of p)
// expect: Object
// -- language:inference: bool from comparison
more = 3 > 2
print(type of more)
// expect: Bool
// -- language:inference: custom type
Point = Type.define({x: Int, y: Int})
q = Point(1, 2)
print(type of q)
// expect: Point
// -- language:inference: none
nothing = none
print(type of nothing)
// expect: None
// -- types-battery:compile: infer return type Int from arithmetic body
add(x: Int, y: Int) => x + y
print(type of add(1, 2))
// expect: Int
// -- types-battery:compile: infer return type String from concat body
greet(name: String) => "Hello, " + name
print(type of greet("a"))
// expect: String
// -- types-battery:compile: infer return type from if-then-else branches
abs(x: Int) => if x > 0 then x else 0 - x
print(type of abs(0 - 3))
// expect: Int
// -- evaluator:B-172 C1 evaluator: Rule 1 — unfolding infers a return type through an untyped helper
inc(x: Int) => x + 1
two(x: Int) => inc(inc(x))
print(type of two(1))
// expect: Int
// -- effects:Stage F3a: print inside a function body does NOT fire at compile time
unused(x: Int): Int =>
  print(x)
print("end")
// expect: end
