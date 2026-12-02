// float.gt: true where the first binary64 float is greater than the second;
// false where either is not a number. a is greater than b where b is less
// than a.
import floats
export definition(a, b) => floats.less(b, a)
