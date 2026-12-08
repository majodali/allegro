// "An extension registers its own fields": a value carries a field its
// extension wrote, and the field's rule says what a primitive's result
// carries. The module units.alg owns the field `unit`.
//
// A number written by `units.metres` is still the number: it adds as any
// number does. It also carries its unit, which any text reads. A sum
// carries what its first operand carries, by the field's rule. A plain
// number carries nothing, and a sum of plain numbers is not asked about.
capability output
import units
a = units.metres(3)
b = units.feet(4)
output.write(spelling(units.unit_of(a)))
output.write(spelling(units.unit_of(3)))
output.write(int.text(a + b))
output.write(spelling(units.unit_of(a + b)))
output.write(spelling(units.unit_of(b + a)))
output.write(spelling(units.unit_of(3 + 4)))
// The value is not changed by being written on: `a` is 3, whatever it carries.
output.write(if a == 3 then "the same bits" else "other bits")
// expect: m
// expect: none
// expect: 7
// expect: m
// expect: ft
// expect: none
// expect: the same bits
