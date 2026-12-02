// int.gt: true where the first signed 64-bit integer is greater than the
// second: the second is less than the first.
import integer
export definition(a, b) => integer.less(b, a)
