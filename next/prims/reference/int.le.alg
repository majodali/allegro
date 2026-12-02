// int.le: true where the first signed 64-bit integer is less than or equal
// to the second: the second is not less than the first.
import integer
export definition(a, b) => !integer.less(b, a)
