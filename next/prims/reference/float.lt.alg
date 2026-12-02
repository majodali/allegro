// float.lt: true where the first binary64 float is less than the second;
// false where either is not a number.
import floats
export definition(a, b) => floats.less(a, b)
