// The forms that write a type beside a value: a binding with a type, a
// function with types, `instanceof`, `subtypeof` and `~T`.
capability output
import standard
Int = standard.Int
String = standard.String
shout(b) => if b then "yes" else "no"
total: Int = 3
output.write(int.text(total + 1))
add(a: Int, b: Int): Int => a + b
output.write(int.text(add(1, 2)))
double = (n: Int): Int => n * 2
output.write(int.text(double(4)))
output.write(standard.type_of(double).name)
// A function with types carries what was written of them; a part not written is there as nothing.
output.write(int.text(count((type of add).params)))
output.write(int.text(count(get((type of first).params, 1))))
output.write((type of add).returns.name)
// A part not written is not claimed.
first(a: Int, b) => a
output.write(int.text(first(7, "x")))
output.write(shout(1 instanceof Int))
output.write(shout("a" instanceof Int))
output.write(shout(1 < 2 && 2 instanceof Int))
output.write(shout(Int subtypeof Int))
output.write(shout(Int subtypeof String))
// A loose type asks for the methods of its type by name.
output.write(shout(1 instanceof ~standard.None))
output.write(shout(1 instanceof ~String))
output.write(shout("a" instanceof ~standard.Bool))
output.write((~Int).name)
// expect: 4
// expect: 3
// expect: 8
// expect: Function
// expect: 2
// expect: 0
// expect: Int
// expect: 7
// expect: yes
// expect: no
// expect: yes
// expect: yes
// expect: no
// expect: yes
// expect: no
// expect: no
// expect: ~Int
