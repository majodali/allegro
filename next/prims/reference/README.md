# Reference definitions

One text for each pure primitive that has a definition: `int.add.alg`
defines `int.add`. A text is a module that exports a function named
`definition`, taking what the primitive takes. It may import other
texts of this directory.

A definition uses kernel primitives and other definitions only. What
is checked of it, and the argument lists it is checked on, are in
`next/prims/reference.ts`. The plan is
`docs/plans/reference-definitions-trial.md`.

    npx tsx next/prims/reference-score.ts

A text whose name is no primitive's is shared code: `integer.alg`
holds what the definitions of the integer primitives stand on,
`bytes.alg` what those of the text primitives stand on,
`decimal.alg` an integer's decimal digits, `floats.alg` what those
of the float primitives stand on, `float_arithmetic.alg` the sum,
product and quotient of floats, rounded, and `wide.alg` the whole
numbers of 1,024 bits that `float.text` counts in. An
import names a file by a plain name, so a text cannot import
`int.add.alg`; what two definitions share goes in such a text.
