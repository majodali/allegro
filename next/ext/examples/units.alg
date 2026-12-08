// A module that owns a metadata field: `unit`, the unit a number is in.
//
// It registers the field with its rule and keeps the writer to itself.
// What it gives out is a constructor for each unit, and a reader. So only
// this module writes the field, and any text reads it: see
// fields.main.alg.
//
// The rule is asked where a primitive function is applied to a value that
// carries the field. It is told what each argument carries, [x] or [],
// and answers the same way. This one says: a result carries what the
// first argument carries.
of_first(on) => if count(on.args) == 0 then [] else on.args[0]
write = register(`unit, of_first)
export metres(x) => write(x, `m)
export feet(x) => write(x, `ft)
export unit_of(x) => carried(x, `unit, `none)
