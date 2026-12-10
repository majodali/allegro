// The forms that are not signs: a list, a record, a member, an entry by
// place, an application, and the two signs that evaluate their second
// operand only where it is needed.
capability output
import standard
point = {x: 3, y: 4}
output.write(standard.type_of(point).name)
output.write(int.text(point.x * point.x + point.y * point.y))
row = [10, 20, 30]
output.write(standard.type_of(row).name)
output.write(int.text(row[1]))
add(a, b) => a + b
output.write(int.text(add(1, 2)))
output.write(int.text(4 |> (n => n * n)))
output.write(standard.type_of(n => n).name)
shout(b) => if b then "yes" else "no"
output.write(shout(1 < 2 && 2 < 3))
output.write(shout(1 > 2 && refuse("not evaluated")))
output.write(shout(1 < 2 || refuse("not evaluated")))
output.write(shout(1 != 2))
output.write(shout(!(1 == 1)))
output.write(shout("a" == "a"))
output.write(shout(1 == "a"))
output.write(int.text((add)(2, 2)))
// What the two signs give carries a type, whichever operand it came from.
output.write(standard.type_of(1 > 2 && 1 < 2).name)
output.write(standard.type_of(1 < 2 || 1 > 2).name)
// expect: Object
// expect: 25
// expect: Array[Int]
// expect: 20
// expect: 3
// expect: 16
// expect: Function
// expect: yes
// expect: no
// expect: yes
// expect: yes
// expect: no
// expect: yes
// expect: no
// expect: 4
// expect: Bool
// expect: Bool
