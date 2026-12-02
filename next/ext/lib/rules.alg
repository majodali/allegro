// Common rules for metadata fields, written in Allegretto.
//
// Whose: the kernel stream (lane R). Chunk K17 of docs/plans/book-pass.md;
// the design is docs/records/book-pass/k17-metadata-fields-proposal.md,
// section 3.9.
//
// A rule is the function an extension registers a field with. The kernel
// asks it where a primitive function is applied to something that carries
// the field. It is given one structure: `fn`, what the function applied
// carries, and `args`, what each argument carries, in order. Something
// carried is a structure of one entry, [x]; nothing carried is []. The
// rule answers in the same way: [y] for a result that carries y, [] for
// one that carries nothing.
//
// More are added by the extension that first needs each.

// No result carries the field: it stays on the values it was written on.
export nothing(on) => []

// A result carries what the first argument carries.
export of_first(on) => if count(on.args) == 0 then [] else on.args[0]
