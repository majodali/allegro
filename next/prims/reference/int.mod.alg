// int.mod: the remainder of two signed 64-bit integers, with the sign of
// the dividend; refused where the divisor is zero.
import integer
export definition(a, b) => integer.division(a, b).remainder
