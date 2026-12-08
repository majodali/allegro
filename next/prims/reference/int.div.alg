// int.div: the quotient of two signed 64-bit integers, truncated toward
// zero, wrapping; refused where the divisor is zero.
import integer
export definition(a, b) => integer.division(a, b).quotient
