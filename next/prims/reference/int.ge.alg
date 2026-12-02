// int.ge: true where the first signed 64-bit integer is greater than or
// equal to the second: the first is not less than the second.
import integer
export definition(a, b) => !integer.less(a, b)
