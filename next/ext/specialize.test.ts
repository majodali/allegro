// What the specializer does, on small programs: where it ends, and where
// it ends having specialized nothing.
//
// A test marked to-do here states what the specializer is to do and does
// not do yet. It fails today, and the suite does not count it. Each prints
// what it measured. A test with no mark holds what works today.
//
// Three measures are taken of a specialization:
//   - the steps `specialize` took, or that it did not end in its budget;
//   - the parts left: the forms in the description of the function made;
//   - the steps a run of the function made takes, beside the original's.

import * as fs from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Kernel, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

/** The functions the cases are written with. The first six are the terminals of next/ext/lib/flat.alg, cut down. */
const HELPERS = [
  "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
  "skip(t, at) => if byte(t, at) == 32 then skip(t, at + 1) else at",
  "blank(t, at) => blank_on(t, at, byte(t, at))",
  "blank_on(t, at, b) => if b == 32 then blank(t, at + 1) else if b == 47 then comment(t, at, byte(t, at + 1)) else at",
  "comment(t, at, b) => if b == 47 then blank(t, line_end(t, at + 2)) else at",
  "line_end(t, at) => if byte(t, at) == 10 || byte(t, at) == 0 - 1 then at else line_end(t, at + 1)",
  "first_column(t, at, q, r) => if byte(t, r) == 10 then first_column(t, at, r + 1, blank(t, r + 1)) else if byte(t, r) == 0 - 1 then r - at else if byte(t, q) == 32 then 0 - 1 else r - at",
  "t1(t, r) => if byte(t, r) == 10 then 1 else 3",
  "t2(t, r) => if byte(t, r) == 10 then 1 else if byte(t, r) == 11 then 2 else 3",
  "t3(t, r) => if byte(t, r) == 10 then 1 else if byte(t, r) == 11 then 2 else if byte(t, r) == 12 then 4 else 3",
  "t4(t, r) => if byte(t, r) == 10 then 1 else if byte(t, r) == 11 then 2 else if byte(t, r) == 12 then 4 else if byte(t, r) == 13 then 5 else 3",
  "power(x, n) => if n == 0 then 1 else x * power(x, n - 1)",
  "run(p, x) => if p.k == `end then x else run(p.next, step(p, x))",
  "step(op, x) => if op.k == `add then x + op.n else if op.k == `mul then x * op.n else x",
  "prog = {k: `add, n: 3, next: {k: `mul, n: 2, next: {k: `add, n: 1, next: {k: `mul, n: 5, next: {k: `end}}}}}",
  // A known pattern matched against a text that is not known: "//", then spaces, then "x".
  "match(p, t, at) => if p.k == `end then at else if p.k == `many then (if byte(t, at) == p.b then match(p, t, at + 1) else match(p.next, t, at)) else if byte(t, at) == p.b then match(p.next, t, at + 1) else 0 - 1",
  "pat_inner = {k: `b, b: 47, next: {k: `b, b: 47, next: {k: `end}}}",
  "pat = {k: `b, b: 47, next: {k: `b, b: 47, next: {k: `many, b: 32, next: {k: `b, b: 120, next: {k: `end}}}}}",
  // A value made anew in the body and handed down unchanged.
  "spaced(c, t, at) => if byte(t, at) == c.b then spaced(c, t, at + 1) else at + c.more",
  // A pattern with a part that reads nothing: a call under a decided condition inside a specialized instance.
  "match_past(p, t, at) => if p.k == `end then at else if p.k == `nothing then match_past(p.next, t, at) else if byte(t, at) == p.b then match_past(p.next, t, at + 1) else 0 - 1",
  "pat_past = {k: `b, b: 47, next: {k: `nothing, next: {k: `nothing, next: {k: `nothing, next: {k: `b, b: 47, next: {k: `end}}}}}}",
  // A value of the program first needed under a condition not decided, while the function it calls is being opened.
  "match_wide(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then match_wide(p.next, t, at + width) else 0 - 1",
  "width = match_wide({k: `end}, \"\", 1)",
  // The same, where knowing the value decides a condition: not known, the branch that reads further is kept.
  "match_ahead(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then match_ahead(p.next, t, at + (if ahead == 1 then 1 else costly(t, at, 9))) else 0 - 1",
  "ahead = match_ahead({k: `end}, \"\", 1)",
  // The same, where a call to the function being opened follows the value in the one branch: the conditions around count again after it.
  "hold(t, at) => if byte(t, at) == 32 then (if steady == 1 then hold(t, at + 1) else 0 - 1) else at",
  "steady = hold(\"\", 1)",
  // A structure made in a specialized instance's body from the specialized instance's own unknown, handed to a function that calls itself with it.
  "outer(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then outer(p.next, t, inner({from: at, step: 1}, t, at + 1)) else 0 - 1",
  "inner(c, t, at) => if byte(t, at) == 32 then inner(c, t, at + c.step) else at + c.from - c.from",
  // A function written in a specialized instance's body, which reads the specialized instance's own unknown and calls itself over a known pattern.
  "outer_fn(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then outer_fn(p.next, t, local(t, at + 1)) else 0 - 1",
  "local(t, from) =>\n  walk = (q, at) => if q.k == `end then at - from + from else if byte(t, at) == q.b then walk(q.next, at + 1) else from\n  walk(pat_spaces, from)",
  "pat_spaces = {k: `b, b: 32, next: {k: `b, b: 32, next: {k: `end}}}",
  // A function written in the body, which calls itself and reads the body's unknown.
  "local_loop(t) =>\n  walk = at => if byte(t, at) == 32 then walk(at + 1) else at\n  walk(0)",
  // A structure that reads itself by its name in the block, as the engine's context does.
  "knotty(t) =>\n  c = {text: t, len: bits.length(t) / 8, rows: tab(c, 0)}\n  spaces(c, c.rows, 0)",
  "tab(c, at) => if at >= c.len then [] else {h: byte(c.text, at), t: tab(c, at + 1)}",
  "spaces(c, r, n) => if count(r) == 0 then n + c.len else spaces(c, r.t, if r.h == 32 then n + 1 else n)",
  // A structure, every entry known, that holds a function written in a block and reading the block's names.
  "held(t) =>\n  base = byte(t, 0)\n  step = at => if at < 3 && byte(t, at) == base then step(at + 1) else at\n  walked({go: step}, 1)",
  "walked(h, from) => h.go(from)",
  // The same handed to a function that calls itself, so the structure is looked at when every entry of it is known.
  "held_far(t) =>\n  base = line_end(t, 0)\n  step = at => if at < base && byte(t, at) == 97 then step(at + 1) else at\n  use_far({go: step}, t, 0) + base - base",
  "use_far(h, t, at) => if byte(t, at) == 120 then h.go(at + 1) else if byte(t, at) == 0 - 1 then 0 - 1 else use_far(h, t, at + 1)",
  // A structure written with a function in it that holds the body's unknown.
  "holds(t) => apply_held({f: x => x + byte(t, 0)}, t, 0)",
  "apply_held(h, t, at) => if byte(t, at) == 32 then apply_held(h, t, at + 1) else h.f(at)",
  // A structure whose entries nothing needs while specializing: which is read is known only at a run.
  "cells(t) => {a: match(pat, t, 0), b: match(pat_spaces, t, 0)}",
  // A structure in a structure: evaluating the outer entry leaves the inner ones.
  "nest(t) => {a: {x: match(pat, t, 0), y: match(pat_inner, t, 0)}, b: {x: match(pat_spaces, t, 0), y: 0}}",
  // The same built by a function that calls itself a known number of times.
  "rows_of(t, at, out) => if at > 2 then out else rows_of(t, at + 1, put(out, [], match(pat_inner, t, at)))",
  // The same built over a length that is not known, by a specialized instance: the entries are in the specialized instance's body.
  "build(p, t, at, out) => if at >= bits.length(t) / 8 then out else build(p, t, at + 1, put(out, [], match(p, t, at)))",
  // What a branch learns from its condition.
  "slashed(t) =>\n  slash = if byte(t, 0) == 47 then 1 else 0\n  if byte(t, 0) == 47 then slash + 10 else slash + 20",
  "turned(t) => if 47 == byte(t, 0) then (if byte(t, 0) == 47 then 1 else 2) else (if byte(t, 0) != 47 then 4 else 3)",
  "unequal(t) => if byte(t, 0) != 47 then (if byte(t, 0) == 47 then 1 else 2) else (if 47 == byte(t, 0) then 3 else 4)",
  "valued(t) => if byte(t, 0) == 47 then (if byte(t, 0) == 48 then 1 else (if byte(t, 0) < 50 then 2 else 3)) else 4",
  "costly(t, at, n) => if n == 0 then at else if byte(t, at) == 32 then costly(t, at + 1, n - 1) else costly(t, at, n - 1)",
  "twice_used(t) =>\n  far = costly(t, 0, 3)\n  (if byte(t, 0) == 47 then far + 1 else 0) + far",
  // A function that calls itself, reached from both branches of a test its own body makes again.
  "signed_num(t, at) => if byte(t, at) == 45 then digits_of(t, at + 1, at) else digits_of(t, at, at)",
  "digits_of(t, at, from) => if byte(t, at) >= 48 && byte(t, at) < 58 then digits_of(t, at + 1, from) else (if byte(t, from) == 45 then 0 - at else at)",
  // Two arguments that are one expression at one call and two at another.
  "held_at(t, x, y, n) => if n == 0 then (if byte(t, x) == 45 then (if byte(t, y) == 45 then 1 else 2) else 3) else held_at(t, x, y, n - 1)",
  "held_last(t, x, y, n) => if n == 0 then (if byte(t, y) == 45 then 1 else 2) else held_last(t, x, y, n - 1)",
  "paired_last(t, a) => if byte(t, a) == 45 then held_last(t, a, a, bits.length(t) / 8 - 2) else 0",
  "paired(t, a) => if byte(t, a) == 45 then held_at(t, a, a, bits.length(t) / 8 - 2) + held_at(t, a, a + 1, bits.length(t) / 8 - 2) else 0",
  // What follows a claim knows the claim.
  "claimed(t) => then(claim(byte(t, 0) == 47), if byte(t, 0) == 47 then 1 else costly(t, 0, 9))",
  "claimed_twice(t) => then(claim(byte(t, 0) == 47), then(claim(47 == byte(t, 0)), bits.length(t)))",
  "claimed_other(t) => then(claim(byte(t, 0) == 47), if byte(t, 1) == 47 then 1 else 2)",
  "claimed_far(t) => then(claim(byte(t, 0) == 47), one_more(if byte(t, 0) == 47 then byte(t, 1) else costly(t, 0, 9)))",
  "one_more(v) => v + 1",
  "claimed_before(t) => (if byte(t, 0) == 47 then 1 else 2) + then(claim(byte(t, 0) == 47), 0)",
  // A known structure that holds a function that holds the structure, left in what a specialization made.
  "ring = {name: 7, eq: same_as(ring)}",
  "same_as(r) => a => a == r.name",
  "warm = if ring.eq(7) then 1 else 0",
  "pair(x, r) => {v: x, t: r}",
  "ringed(x) => (if x == 0 then pair(x + warm, ring) else pair(1, ring)).t.name + x",
  // A structure that holds itself and rests on the parameter: one entry is worked out from the structure.
  "knot_grows(x, i, out) => if i == count(x.rules) then out else knot_grows(x, i + 1, put(out, [], i + x.more))",
  "knot(g) =>",
  "  x = {rules: g, more: 1, grows: knot_grows(x, 0, [])}",
  "  x",
  "export knot_read(f, g) => count(f(g).grows) + f(g).more",
  // A search of the entries of a structure that is not known, called from a function written in place.
  "entry_named(ms, name, i) => if i == count(ms) then [] else if key(ms, i) == name then ms[i] else entry_named(ms, name, i + 1)",
  "member_of(p, name) => found_f(entry_named(p.members, name, 0))",
  "found_f(e) => if count(e) == 0 then 0 - 1 else e.f",
  // Functions made in a body that is specialized.
  "count_to(n) => if n == 0 then 0 else 1 + count_to(n - 1)",
  "slow(p, t, at) => if p.k == `end then count_to(1500) + at else if byte(t, at) == p.b then slow(p.next, t, at + 1) else 0 - 1",
  "pat_slow = {k: `b, b: 32, next: {k: `b, b: 97, next: {k: `end}}}",
  "export made_handed(t) => x => run(prog, x) + byte(t, 0) + power(2, 5)",
  "export made_in_structure(u) => {a: x => run(prog, x), b: (x, y) => power(x, 3) + y}",
  "export made_calls_itself(t) =>\n  walk = at => if byte(t, at) == 32 then walk(at + 1) else at + power(2, 3)\n  walk",
  "export made_too_long(t) => x => x + count_to(1000) + byte(t, 0)",
  "export made_around(t) =>\n  k = power(2, 5)\n  b = byte(t, 0)\n  x => x + k + b + run(prog, x)",
  "export made_around_long(t) =>\n  big = slow(pat_slow, t, 0)\n  x => x + big + byte(t, 0) + run(prog, x)",
  "export made_use(f, t, x) => f(t)(x)",
  // A maker and what uses its function, under one entry: `specialize` is given the function this makes.
  "export under_entry(f, user) => (t, x) => user(f, t, x)",
  "export made_use_structure(f, t, x) => f(0).a(x) + f(0).b(x, 1)",
  "export made_text = \" a\"",
  "export made_blanks = \"    a\"",
  "export made_number = 4",
  "export made_zero = 0",
  // What is left, fit to be a function's body and a module's.
  "export shared_once(t) =>\n  far = costly(t, 0, 9)\n  x => x + far",
  "export shared_use(f, t, x) =>\n  g = f(t)\n  g(x) + g(x + 1) + g(x + 2)",
  "export refuses(t) => if byte(t, 0) == 32 then 1 else refuse(\"not a blank\")",
  "export self_named(t) =>\n  kept = {name: 7, pick: a => if a == 0 then byte(t, 0) else kept.name}\n  kept",
  "export self_use(f, t, x) => f(t).pick(x)",
  // A function made knows the facts in force where it is written.
  "export knows_branch(t) => if byte(t, 0) == 32 then (x => if byte(t, 0) == 32 then x + 1 else x + count_to(1000)) else (x => x + 2)",
  "export knows_claim(t) => then(claim(byte(t, 0) == 32), x => if byte(t, 0) == 32 then x + 1 else x + count_to(1000))",
  "export knows_block(t) =>\n  g(x) => if byte(t, 0) == 32 then x + 1 else if x == 0 then 2 else g(x - 1)\n  if byte(t, 0) == 32 then g else g",
  "in_branch(t) =>\n  g(x) => if byte(t, 0) == 32 then x + 1 else x + count_to(1000)\n  g",
  "export knows_block_in_branch(t) => if byte(t, 0) == 32 then in_branch(t) else (x => x + 2)",
  "export unread(t) =>\n  first = t\n  kept = {a: first}\n  loop(n) => if n == 0 then 0 else loop(n - 1)\n  pick(s, x) => if s.a == t then x else 0\n  picked(x) => pick(kept, x)\n  x => if loop(2000) == 0 then picked(x) else 0",
  // A use carried into the branches of what it uses, equal expressions joined, an instance written in where it is called.
  "found_two(t) => if byte(t, 0) == 47 then {ok: true, at: 1} else {ok: false, at: 0}",
  "found_one(t) => if byte(t, 0) == 47 then {ok: true, at: 1} else {ok: false}",
  "after_found(r) => if r.ok then r.at + 10 else 0 - 1",
  "at_twice(r) => r.at + r.at",
  "squared(x) => x * x",
  // A structure known in part, and a symbol that is known.
  "rule_named(c, name, at) => rule_step(c, get(c.rules, name), at)",
  "rule_step(c, p, at) => if p.k == `end then at else if byte(c.text, at) == p.b then rule_named(c, p.then, at + 1) else 0 - 1",
  "rules = {first: {k: `b, b: 47, then: `second}, second: {k: `b, b: 47, then: `third}, third: {k: `b, b: 32, then: `last}, last: {k: `end}}",
  "gathered(c, at) => if byte(c.text, at) < 0 then count(c.seen) + c.base else gathered({text: c.text, base: c.base, seen: {h: byte(c.text, at), t: c.seen}}, at + 1)",
  "grown(t, at, out) => if byte(t, at) < 0 then count(out) else grown(t, at + 1, put(out, [], byte(t, at)))",
  "sym_named(name, t, at) => sym_step(get(rules, name), t, at)",
  "sym_step(p, t, at) => if p.k == `end then at else if byte(t, at) == p.b then sym_named(p.then, t, at + 1) else 0 - 1",
  // The same pattern as a row, walked by a number.
  "match_at(ps, i, t, at) => if ps[i].k == `end then at else if ps[i].k == `many then (if byte(t, at) == ps[i].b then match_at(ps, i, t, at + 1) else match_at(ps, i + 1, t, at)) else if byte(t, at) == ps[i].b then match_at(ps, i + 1, t, at + 1) else 0 - 1",
  "row = [{k: `b, b: 47}, {k: `b, b: 47}, {k: `many, b: 32}, {k: `b, b: 120}, {k: `end}]",
  // A function's call to itself, put off in an entry of what it gives.
  "spaces_in(t, at) => if byte(t, at) == 32 then counted_on(spaces_in(t, at + 1)) else {n: 0}",
  "counted_on(rest) => {n: rest.n + 1}",
];

/** A case: a function of one parameter, and arguments on which the function made must answer as the original does. */
const CASES = {
  byte_known: ["t => byte(t, 0)", ['"x"', '""']],
  part_known: ["t => rule_named({text: t, rules: rules}, `first, 0)", ['"// x"', '"//x"', '"/"', '""']],
  part_same_shape: ["t => gathered({text: t, base: 10, seen: []}, 0)", ['"abc"', '""']],
  part_grows: ["t => grown(t, 0, [7])", ['"abcdefgh"', '""']],
  truth_of_comparison: ["r => if r.x == 1 then (if r.y == 2 then 1 == 1 else 1 == 0) else 1 == 0", ["{x: 1, y: 2}", "{x: 1, y: 5}", "{x: 0, y: 2}"]],
  symbol_known: ["t => sym_named(`first, t, 0)", ['"// x"', '"//x"', '"/"', '""']],
  carried: ["t => after_found(found_two(t))", ['"/"', '"x"', '""']],
  carried_missing: ["t => after_found(found_one(t))", ['"/"', '"x"', '""']],
  carried_twice: ["t => at_twice(found_two(t))", ['"/"', '"x"']],
  carried_unguarded: ["t => found_one(t).at", ['"/"']],
  joined_twice: ["t => (byte(t, 0) + 1) * (byte(t, 0) + 1)", ['"/"', '""']],
  joined_in_branches: ["t => if byte(t, 1) == 47 then byte(t, 0) * 2 + 1 else byte(t, 0) * 2 + 2", ['"//"', '"x"', '""']],
  written_in_twice: ["t => squared(byte(t, 0) + 1) + squared(byte(t, 1) + 2)", ['"/x"', '""']],
  skip: ["t => skip(t, 0)", ['"  x"', '"x"', '""']],
  skip_tested_1: ["t => t1(t, skip(t, 0))", ['"  x"', '"x"']],
  skip_tested_4: ["t => t4(t, skip(t, 0))", ['"  x"', '"x"']],
  blank: ["t => blank(t, 0)", ['"  x"', '"// a"', '""']],
  blank_tested_1: ["t => t1(t, blank(t, 0))", ['"  x"', '"x"']],
  blank_tested_2: ["t => t2(t, blank(t, 0))", ['"  x"', '"x"']],
  blank_tested_3: ["t => t3(t, blank(t, 0))", ['"  x"', '"x"']],
  first_column: ["t => first_column(t, 0, 0, blank(t, 0))", ['"x"', '" x"', '""']],
  power_known: ["x => power(x, 5)", ["3", "2"]],
  ringed: ["x => ringed(x)", ["0", "3"]],
  knotted: ["g => knot(g)", ["[1, 2, 3]", "[]"]],
  claimed: ["t => claimed(t)", ['"/"', '"/ x"']],
  claimed_twice: ["t => claimed_twice(t)", ['"/"', '"/ x"']],
  claimed_other: ["t => claimed_other(t)", ['"//"', '"/ x"']],
  claimed_far: ["t => claimed_far(t)", ['"/"', '"/ x"']],
  claimed_before: ["t => claimed_before(t)", ['"/"', '"/ x"']],
  power_thousand: ["x => power(x, 1000)", ["1", "3"]],
  power_far: ["x => power(x, 20000)", ["1", "3"]],
  program_known: ["x => run(prog, x)", ["3", "10"]],
  match_parts: ["t => match(pat, t, 0)", ['"//   x"', '"//x"', '"/ x"', '"//  y"', '""']],
  match_index: ["t => match_at(row, 0, t, 0)", ['"//   x"', '"//x"', '"/ x"', '"//  y"', '""']],
  anew_kept: ["t => spaced({b: 32, more: 7}, t, 0)", ['"   x"', '"x"', '""']],
  anew_inner: ["t => outer(pat_inner, t, 0)", ['"/  /   "', '"//"', '"/ x"', '""']],
  knotty: ["t => knotty(t)", ['" a b "', '"x"', '""']],
  local_loop: ["t => local_loop(t)", ['"   x"', '"x"', '""']],
  held: ["t => held(t)", ['"aaab"', '"ab"', '""']],
  slashed: ["t => slashed(t)", ['"/"', '"x"', '""']],
  signed_num: ["t => signed_num(t, 0)", ['"-12"', '"12"', '"-"', '"x"', '""']],
  paired: ["t => paired(t, skip(t, 0))", ['"-xab"', '"--ab"', '"xxab"', '" -xab"']],
  paired_last: ["t => paired_last(t, skip(t, 0))", ['"-xab"', '"--ab"', '"xxab"', '" -xab"']],
  turned: ["t => turned(t)", ['"/"', '"x"', '""']],
  unequal: ["t => unequal(t)", ['"/"', '"x"', '""']],
  valued: ["t => valued(t)", ['"/"', '"0"', '"x"', '""']],
  twice_used: ["t => twice_used(t)", ['"/  x"', '"   x"', '"x"', '""']],
  cells: ["t => get(cells(t), if byte(t, 0) == 32 then `b else `a)", ['"//   x"', '"  "', '"/ x"', '" x"']],
  nested: ["t => get(get(nest(t), if byte(t, 0) == 32 then `b else `a), if byte(t, 1) == 32 then `y else `x)", ['"//   x"', '"  "', '"/ x"', '" x"', '"//"']],
  rows_known: ["t => get(rows_of(t, 0, []), if byte(t, 0) == 47 then 0 else if byte(t, 1) == 47 then 1 else 2)", ['"//x"', '"x//"', '"xx//"', '"xxx"']],
  rows_copy: ["t => get(build(pat_inner, t, 0, []), if byte(t, 0) == 47 then 0 else 1)", ['"//x"', '"x//"', '"xx"']],
  holds: ["t => holds(t)", ['"  x"', '"x"', '""']],
  held_far: ["t => held_far(t)", ['"  xaab"', '"xa"', '"aaa"', '""']],
  anew_function: ["t => outer_fn(pat_inner, t, 0)", ['"/  /  "', '"/ /  "', '"//"', '"/ x"', '""']],
  match_past: ["t => match_past(pat_past, t, 0)", ['"//"', '"/x"', '""']],
  match_wide: ["t => match_wide(pat, t, 0)", ['"//   x"', '"//x"', '"/ x"', '""']],
  match_ahead: ["t => match_ahead(pat, t, 0)", ['"//   x"', '"//x"', '"/ x"', '""']],
  hold: ["t => hold(t, 0)", ['"   x"', '"x"', '""']],
  member_direct: ["p => member_of(p, `shown)", ["{members: {eq: {f: 5}, shown: {f: 7}}}", "{members: {shown: {f: 7}}}", "{members: {eq: {f: 5}}}", "{members: {}}"]],
  member_in_place: ["p => (x => member_of(x, `shown))(p)", ["{members: {eq: {f: 5}, shown: {f: 7}}}", "{members: {shown: {f: 7}}}", "{members: {eq: {f: 5}}}", "{members: {}}"]],
  refutation_kept: ["x => (if x + 1 == 5 then 1 else 2) == 9", ["4", '"no"']],
  refutation_kept_less: ["x => (if x + 1 == 5 then 1 else 2) < 9", ["4", '"no"']],
  put_off_in_entry: ["t => spaces_in(t, 0).n", ['""', '" "', '"   x"', '"x"']],
} as const satisfies Record<string, readonly [string, readonly string[]]>;
type Name = keyof typeof CASES;

const lines = [
  "capability output",
  ...HELPERS,
  ...Object.entries(CASES).flatMap(([n, [f, given]]) => [`export case_${n} = ${f}`, ...given.map((a, i) => `export case_${n}_given_${i} = ${a}`)]),
  "",
];

interface Measured {
  /** False when `specialize` did not end in its budget. */
  readonly ends: boolean;
  /** The steps `specialize` took. */
  readonly steps: number;
  /** The forms in the description of the function made. */
  readonly parts: number;
  /** The steps the original takes over the case's arguments, and the function made. */
  readonly original: number;
  readonly made: number;
  /** True when the function made answers as the original on each argument. */
  readonly same: boolean;
}

const kernelWith = (): { k: Kernel; member: (name: string) => Value } => {
  const e = emitted(lines.join("\n"), "next/ext/lib/specialize_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (name: string): Value => {
    const found = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name);
    if (found === undefined) throw new Error(`no ${name}`);
    return found[1];
  };
  return { k, member };
};

/** `describing` false leaves the parts uncounted: a function made that holds a value holding itself cannot be described (see the test of it). */
const measure = (name: Name, budget: number, describing = true): Measured => {
  const { k, member } = kernelWith();
  const f = member(`case_${name}`);
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, budget);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: budget * 10 });
  const ends = k.kind(k.current(done.value)) === "composed-function";
  if (!ends) return { ends, steps: done.steps, parts: 0, original: 0, made: 0, same: false };
  const parts = (v: Value): number => {
    const s = k.current(k.evaluate(v).value);
    if (k.kind(s) !== "structure") return 0;
    const entries = k.entriesOf(s);
    const named = (key: Value | null): string | undefined => (key !== null && k.kind(key) === "symbol" ? k.symbolName(key) : undefined);
    let n = entries.some(([key]) => named(key) === "form") ? 1 : 0;
    for (const [key, x] of entries) if (named(key) !== "at") n += parts(x);
    return n;
  };
  const described = describing ? k.evaluate(k.expression(k.kernelPrimitive("describe"), [k.inspectionRight(), done.value]), { steps: 1e8 }) : undefined;
  let original = 0;
  let made = 0;
  let same = true;
  CASES[name][1].forEach((_, i) => {
    const a = member(`case_${name}_given_${i}`);
    const [r0, r1] = [k.evaluate(k.expression(f, [a]), { steps: 1e7 }), k.evaluate(k.expression(done.value, [a]), { steps: 1e7 })];
    original += r0.steps;
    made += r1.steps;
    const [v0, v1] = [k.current(r0.value), k.current(r1.value)];
    same &&= k.kind(v0) === "bits" && k.kind(v1) === "bits" && Buffer.from(k.bitsOf(v0).bytes).equals(Buffer.from(k.bitsOf(v1).bytes));
  });
  return { ends, steps: done.steps, parts: described === undefined ? 0 : parts(described.value), original, made, same };
};

const shown = (m: Measured): string =>
  m.ends ? `ends in ${m.steps} steps, ${m.parts} parts left, a run takes ${m.made} steps where the original takes ${m.original}` : `does not end in ${m.steps} steps`;

// ---- What works today.

for (const name of ["byte_known", "skip", "blank", "skip_tested_1", "blank_tested_1"] as const) {
  test(`specializing ${name} ends, and the function made answers as the original`, (t) => {
    const m = measure(name, 100_000);
    t.diagnostic(shown(m));
    assert.ok(m.ends && m.same, shown(m));
    assert.ok(m.made <= m.original);
  });
}

test("a function's call to itself, put off in an entry, is left as a call: specializing ends", (t) => {
  // A value put off keeps the count of conditions not decided where it was written. Evaluated
  // under a lower count, the call in it was opened again without end (20,000 steps did not do).
  const m = measure("put_off_in_entry", 20_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

for (const name of ["refutation_kept", "refutation_kept_less"] as const) {
  test(`a choice whose two answers are the same keeps the refutation of its condition (${name})`, () => {
    // A primitive carried into the branches of a choice gives the same answer in both. The condition adds a
    // number to the argument: handed a text it is refuted, and so is the function made.
    const { k, member } = kernelWith();
    const f = member(`case_${name}`);
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, 20_000);
    const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 200_000 }).value;
    assert.equal(k.kind(k.current(made)), "composed-function");
    const [number, text] = [member(`case_${name}_given_0`), member(`case_${name}_given_1`)];
    for (const g of [f, made]) {
      const [onNumber, onText] = [k.evaluate(k.expression(g, [number]), { steps: 1e6 }), k.evaluate(k.expression(g, [text]), { steps: 1e6 })];
      assert.equal(onNumber.refuted, false);
      assert.equal(k.bitsOf(k.current(onNumber.value)).bytes[0], name === "refutation_kept" ? 0 : 1);
      assert.equal(onText.refuted, true, g === f ? "as written" : "the function made");
    }
  });
}

// ---- A call to a function being opened is opened where what it is given is known: a function
// that calls itself with an argument that is known uses the argument.

test("a power with a known exponent is left with no call and no test of the exponent", (t) => {
  const m = measure("power_known", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // x * x * x * x * x * 1 is five multiplications; the original also tests the exponent six times and calls itself five.
  assert.ok(m.made * 2 <= m.original, shown(m));
});

test("a known program run on an unknown number is left as the program's own arithmetic", (t) => {
  const m = measure("program_known", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 2 <= m.original, shown(m));
});

// ---- What is left of an argument is final. Evaluated again at each place the parameter
// stands, the calls it left as calls would be opened one level further each time, and where
// a function calls itself from several places the levels would multiply.

test("a value that is not known and is used four times stands once in what is left", (t) => {
  const [one, four] = [measure("skip_tested_1", 100_000), measure("skip_tested_4", 100_000)];
  t.diagnostic(`used once: ${shown(one)}; used four times: ${shown(four)}`);
  assert.ok(four.ends && four.same, shown(four));
  // Each test of a byte opens `byte`, 28 parts, so three more are 84. The whole of `skip` is
  // 91 parts: three more uses must bring less than one more `skip` each would.
  assert.ok(four.parts - one.parts < 100, `${four.parts - one.parts} parts more for three more uses`);
  assert.ok(four.steps < 1_000, shown(four));
});

test("a value read by a function that calls itself from several places, used twice, is left small", (t) => {
  const [one, two] = [measure("blank_tested_1", 100_000), measure("blank_tested_2", 100_000)];
  t.diagnostic(`used once: ${shown(one)}; used twice: ${shown(two)}`);
  assert.ok(two.ends && two.same, shown(two));
  assert.ok(two.parts < one.parts * 2, `${two.parts} parts where one use leaves ${one.parts}`);
});

test("the same value used three times: specializing ends", (t) => {
  const m = measure("blank_tested_3", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.steps < 1_000 && m.parts < 1_000, shown(m));
});

test("the terminal that begins a module in the flat grammar: specializing ends", (t) => {
  const m = measure("first_column", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.steps < 1_000 && m.parts < 1_000, shown(m));
});

// ---- The engine. The grammar is the known argument of functions that call themselves.

test("the engine specialized over Allegretto's whole grammar ends, and reads a text as the engine does", (t) => {
  const text = ["capability output", "import engine", "import allegretto", "p = engine.prepared(allegretto.language)", "export reader = text => engine.parses(p, text)", "export ways(a) => if is_failure(a) then 0 - 1 else length(a.readings)", "length(l) => if count(l) == 0 then 0 else 1 + length(l.t)", ""].join("\n");
  const e = emitted(text, "next/ext/lib/specialized_engine.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const d of e.imports) load(k, d, prims);
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (name: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name)![1];
  const b = new Uint8Array(4);
  // A value of the program first needed while specializing is worked out then, in full, and the engine's first
  // reading takes that many steps fewer. The grammar remembers the rule of a line, so the table of what is
  // remembered is not empty and is specialized too. Specializing takes 363,716 steps. The budget is 1,000,000,
  // and 500,000 is held.
  new DataView(b.buffer).setUint32(0, 1_000_000);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("reader"), k.bits(b)]), { steps: 1e7 });
  assert.equal(k.kind(k.current(done.value)), "composed-function", `does not end in ${done.steps} steps`);
  assert.ok(done.steps < 500_000, `specializing took ${done.steps} steps`);
  // The engine's context reads itself by a name of a block. The block is written out, and the function made is a new one.
  assert.notEqual(k.current(done.value), k.current(member("reader")), "the function as written was given back");
  const read = (reader: Value, source: string): { ways: bigint; steps: number } => {
    const r = k.evaluate(k.expression(reader, [k.bits(new TextEncoder().encode(source))]), { steps: 1e8 });
    const c = k.bitsOf(k.current(k.evaluate(k.expression(member("ways"), [r.value]), { steps: 1e8 }).value)).bytes;
    return { ways: new DataView(c.buffer, c.byteOffset, 8).getBigInt64(0), steps: r.steps };
  };
  for (const source of ["capability output\nx = 1 + 2 * 3\nf(a) =>\n  b = a\n  b\noutput.write(int.text(f(x)))\n", "x = = 1\n"]) {
    const [plain, made] = [read(member("reader"), source), read(done.value, source)];
    t.diagnostic(`specialize: ${done.steps} steps; a reading: ${made.steps} steps where the engine takes ${plain.steps}`);
    assert.equal(made.ways, plain.ways);
    assert.ok(made.steps <= plain.steps);
  }
  // The lines read in turns keep the grammar they began with as a parameter, so the lines after
  // the first are read by specialized instances too.
  const lines = Array.from({ length: 12 }, (_, i) => `v${i} = f(${i}) + ${i} * 2`).join("\n") + "\n";
  const [plain, made] = [read(member("reader"), lines), read(done.value, lines)];
  t.diagnostic(`twelve lines: ${made.steps} steps where the engine takes ${plain.steps}`);
  assert.equal(made.ways, plain.ways);
  // These lines, rows of signs, take 124,452 steps where the engine takes 212,195. What is held here is that
  // the lines after the first gain at all.
  assert.ok(made.steps * 100 <= plain.steps * 95, `${made.steps} steps where the engine takes ${plain.steps}`);
});

// ---- A call under a condition not decided, to a function being
// opened, goes to a specialized instance made for the arguments that are known.

test("a known pattern walked by its parts: no test of the pattern is left", (t) => {
  const m = measure("match_parts", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // What is left reads the text's bytes, and those steps stay: six of every ten at most.
  assert.ok(m.made * 10 <= m.original * 6, shown(m));
});

// The stated limit of the rule: a number worked out anew under a condition not decided
// becomes unknown, and what is read by it with it.
test("the same pattern walked by a number", { todo: "the stated limit of rule B2: an index worked out anew becomes unknown" }, (t) => {
  const m = measure("match_index", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 6, shown(m));
});

// All or nothing: a known number of a thousand is opened a thousand times, or the answer is
// "limit". The walks that make a body of what is left keep stacks of their own, and the
// test after this one opens twenty thousand.
test("a power with an exponent of a thousand is opened whole, and what is made runs", (t) => {
  const m = measure("power_thousand", 1_000_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 2 <= m.original, shown(m));
  const short = measure("power_thousand", 2_000);
  assert.ok(!short.ends, "a budget that does not cover it gives no function");
});

// The walks of the kernel's core keep stacks of their own, and an exponent of twenty thousand is opened whole.
// The parts left are not counted here: the count of this file calls itself once a level.
test("a power with an exponent of twenty thousand is opened whole, and what is made runs", (t) => {
  const { k, member } = kernelWith();
  const f = member("case_power_far");
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 10_000_000);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 100_000_000 });
  assert.equal(k.kind(k.current(done.value)), "composed-function", `does not end in ${done.steps} steps`);
  CASES.power_far[1].forEach((_, i) => {
    const a = member(`case_power_far_given_${i}`);
    const [r0, r1] = [k.evaluate(k.expression(f, [a]), { steps: 1e7 }), k.evaluate(k.expression(done.value, [a]), { steps: 1e7 })];
    t.diagnostic(`specialize: ${done.steps} steps; a run takes ${r1.steps} steps where the original takes ${r0.steps}`);
    assert.deepEqual([...k.bitsOf(k.current(r1.value)).bytes], [...k.bitsOf(k.current(r0.value)).bytes]);
    assert.ok(r1.steps * 2 <= r0.steps, `${r1.steps} steps where the original takes ${r0.steps}`);
  });
});

test("a value made anew and handed down unchanged stays known in the specialized instance", (t) => {
  const m = measure("anew_kept", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 8, shown(m));
  // With the value known, `c.b` and `c.more` are read while specializing: 69 parts. Left
  // unknown, the call stays a call to the function as written and both are read at each run: 114.
  assert.ok(m.parts < 100, shown(m));
});

test("inside a specialized instance, a call under a decided condition is opened and makes no specialized instance", (t) => {
  const m = measure("match_past", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The three parts that read nothing are passed while specializing, with no specialized instance for each: 68
  // parts. A specialized instance for each is 83.
  assert.ok(m.parts < 75, shown(m));
});

test("a value of the program first needed while a function is specialized is the program's still", (t) => {
  const m = measure("match_wide", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

// A value of the program first needed under a condition not decided is worked out as it would have been
// before the specialization began. The conditions around the place that needs it are not its own. Were they,
// a call it makes to a function being opened would be left as a call, and the value would not be known: a
// test of the value and the function `costly` would stay in what is made, 584 parts where 140 are left.
test("a value of the program first needed under a condition not decided is known, and decides what rests on it", (t) => {
  const m = measure("match_ahead", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.parts < 200, shown(m));
});

test("after a value of the program is worked out, the conditions around count again: the call that follows goes to a specialized instance", (t) => {
  const m = measure("hold", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // 66 parts. With the conditions around forgotten after the value, the function is opened once more: 88.
  assert.ok(m.parts < 80, shown(m));
});

test("a structure made from a specialized instance's own unknown does not leave the specialized instance", (t) => {
  const m = measure("anew_inner", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("a function written in a specialized instance's body gets no specialized instance of its own outside it", (t) => {
  const m = measure("anew_function", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The block is written out inside the specialized instance in whose body it was evaluated.
  assert.ok(m.made < m.original, shown(m));
});

test("a function written in the body that calls itself: what is made answers as the original", (t) => {
  const m = measure("local_loop", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The block is written out in what is made, and a new function is made: it takes fewer steps.
  assert.ok(m.made < m.original, shown(m));
});

test("a structure that reads itself by its name in a block: what is made answers as the original", (t) => {
  const m = measure("knotty", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("a structure wholly known that holds a function of a block: the block is written out all the same", (t) => {
  const m = measure("held", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("the same, handed on to a function that calls itself; and a value read by its name and directly is worked out once", (t) => {
  const m = measure("held_far", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // `base` is read by its name in `step` and directly at the end. Written once, under the
  // name, a run takes 556 steps. Written twice it is worked out twice, 778, more than the original's 633.
  assert.ok(m.made <= m.original, shown(m));
});

test("a structure written with a function in it that holds the body's unknown", (t) => {
  const m = measure("holds", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

// ---- What is left unevaluated is specialized too. An entry of a structure that nothing
// needs while specializing is evaluated ahead before the function is made. The engine's
// reading sits in such entries: the table of what is remembered.

test("the entries of a structure that only a run chooses between are specialized", (t) => {
  const m = measure("cells", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 7, shown(m));
});

test("the same, the structure built by a function that calls itself a known number of times", (t) => {
  const m = measure("rows_known", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 7, shown(m));
});

test("the same, the structure built by a specialized instance over a length that is not known", (t) => {
  const m = measure("rows_copy", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 7, shown(m));
});

test("a structure in a structure: what evaluating one entry leaves is taken in turn", (t) => {
  const m = measure("nested", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made * 10 <= m.original * 7, shown(m));
});

// ---- What a branch learns from its condition. Where both branches of a
// conditional are evaluated, each knows how the condition came out: the condition itself,
// and where it is an equality with a known value that held, the other side's value. An
// answer is kept with the facts it used, and serves only where they hold.

test("a value written before a conditional is worked out in each branch with what the branch knows", (t) => {
  const m = measure("slashed", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // What is left is `if byte(t, 0) == 47 then 11 else 20`: one reading of the byte and one test.
  assert.ok(m.parts < 30, shown(m));
});

test("equality is the same either way round, and what is learned of `!=` is learned of `==`", (t) => {
  const m = measure("turned", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.parts < 30, shown(m));
});

test("where an equality with a known value held, the other side is that value: tests of it with other values are decided", (t) => {
  const m = measure("valued", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // What is left is `if byte(t, 0) == 47 then 2 else 4`.
  assert.ok(m.parts < 30, shown(m));
});

test("a value used in a branch and after it is still worked out once at a run", (t) => {
  const m = measure("twice_used", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= m.original, shown(m));
});

test("a specialized instance reached from both branches of a test is evaluated knowing neither outcome", (t) => {
  const m = measure("signed_num", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("a condition that is an inequality: what it teaches is learned of the equality", (t) => {
  const m = measure("unequal", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // What is left is one test: `if byte(t, 0) != 47 then 2 else 3`.
  assert.ok(m.parts < 35, shown(m));
});

// ---- A specialized instance for the knowledge that applies. A function is
// specialized first knowing nothing but its known arguments, and what its body looks up is
// noted. Where the facts in force at a call are about what it looks up, an instance is made
// for them. An instance made with one knowledge is never called where another applies.

test("a function reached from both branches of a test its body makes again gets an instance for each outcome", (t) => {
  const m = measure("signed_num", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // Each instance has lost the test at the end of the loop: 159 steps where one instance that knows neither outcome takes 175.
  assert.ok(m.made < 170, shown(m));
});

test("a function that walks a text is not made again for each thing known of each place it has passed", (t) => {
  const m = measure("skip", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // The facts about bytes already passed are about nothing the function looks up. Counted in, they gave 7,194 parts.
  assert.ok(m.parts < 150 && m.steps < 500, shown(m));
});

test("what is known of one argument is known of another only where the two are one expression", (t) => {
  const m = measure("paired", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("an expression that two arguments both are is said by either place: what is known of it applies whichever the body reads", (t) => {
  const m = measure("paired_last", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // Said by the later place too, the fact applies and the test at the end of the loop is gone: 148 steps. Said by the first only, 178.
  assert.ok(m.made < 165, shown(m));
});

// ---- What follows a claim knows the claim (rule 4 of the one evaluation).

test("what follows a claim is evaluated knowing the claim: a test of what was claimed is decided", (t) => {
  const m = measure("claimed", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  // What is left is the claim and 1: the branch that calls `costly` is gone.
  assert.ok(m.parts < 30, shown(m));
});

test("a claim made again after it was made is decided while specializing, either way round", (t) => {
  const [once, twice] = [measure("claimed", 100_000), measure("claimed_twice", 100_000)];
  t.diagnostic(shown(twice));
  assert.ok(twice.ends && twice.same, shown(twice));
  // One claim is left, not two: no more parts than the case with one claim and a number has, and a few for `bits.length`.
  assert.ok(twice.parts <= once.parts + 6, `${shown(twice)}; one claim leaves ${once.parts}`);
});

test("a claim teaches only what it claims: a test of something else is left", (t) => {
  const [known, other] = [measure("claimed", 100_000), measure("claimed_other", 100_000)];
  t.diagnostic(shown(other));
  assert.ok(other.ends && other.same, shown(other));
  assert.ok(other.parts > known.parts + 10, `${shown(other)}; with the test decided ${known.parts}`);
});

test("a claim teaches what follows it and nothing beside it", (t) => {
  const [known, before] = [measure("claimed", 100_000), measure("claimed_before", 100_000)];
  t.diagnostic(shown(before));
  assert.ok(before.ends && before.same, shown(before));
  // The test beside the claim is not behind it, and stays a test.
  assert.ok(before.parts > known.parts + 10, `${shown(before)}; behind the claim ${known.parts}`);
});

test("a known structure that holds a function that holds the structure is written out once: the specialization ends", (t) => {
  // Before the mend the walk that writes out what is left followed the circle and ran out of memory.
  const m = measure("ringed", 100_000, false);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
});

test("a structure that holds itself and rests on the parameter: the function made gives one whose entries are read as the original's", () => {
  // The entry that holds the structure is read by nothing while specializing: it is read from what the function made gives.
  const { k, member } = kernelWith();
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("case_knotted"), k.bits(b)]), { steps: 1e6 }).value;
  assert.equal(k.kind(k.current(made)), "composed-function");
  for (const i of [0, 1]) {
    const read = (f: Value): string => {
      const v = k.current(k.evaluate(k.expression(member("knot_read"), [f, member(`case_knotted_given_${i}`)]), { steps: 1e6 }).value);
      return k.kind(v) === "bits" ? Buffer.from(k.bitsOf(v).bytes).toString("hex") : k.kind(v);
    };
    assert.equal(read(made), read(member("case_knotted")));
  }
});

test("what is left is written whole where a function is reached again from inside itself: the grammar's analysis, specialized, answers as written", () => {
  // `facts` of next/ext/lib/analysis.alg makes a structure that reads itself by a name and hands itself to
  // functions that call themselves. A function reached again from inside itself is written whole. Given back
  // as it stood, with what was in it not written, the function made would hold a stand-in of the
  // specializing, and answer with an expression where the original answers with a number.
  const text = fs.readFileSync("next/ext/lib/analysis.alg", "utf8").replace(/^import /m, "import allegretto\nimport ") +
    "\nexport facts_test = facts\nexport g_test = allegretto.language\nexport facts_read(f, g) => count(f(g).grows) + count(f(g).kept)\n";
  const e = emitted(text, "next/ext/lib/analysis_copy.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const d of e.imports) load(k, d, prims);
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), []), { steps: 1e8 }).value);
  const member = (name: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name)![1];
  const b = new Uint8Array(4);
  // 20,000 steps: specializing takes 4,462, as functions in no ring of calls are unfolded in the values
  // evaluated after.
  new DataView(b.buffer).setUint32(0, 20_000);
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("facts_test"), k.bits(b)]), { steps: 1e8 }).value;
  assert.equal(k.kind(k.current(made)), "composed-function");
  const read = (f: Value): string => {
    const v = k.current(k.evaluate(k.expression(member("facts_read"), [f, member("g_test")]), { steps: 1e8 }).value);
    return k.kind(v) === "bits" ? Buffer.from(k.bitsOf(v).bytes).toString("hex") : k.kind(v);
  };
  assert.equal(read(member("facts_test")), "0000000000000010");
  assert.equal(read(made), read(member("facts_test")));
});

test("a value made after a claim, and not known, still rests on the claim: it is not worked out again knowing nothing", (t) => {
  const [known, far] = [measure("claimed", 100_000), measure("claimed_far", 100_000)];
  t.diagnostic(shown(far));
  assert.ok(far.ends && far.same, shown(far));
  // The argument of `one_more` is made after the claim and comes to `byte(t, 1)`, which no one knows. The branch
  // that calls `costly` is gone from it all the same: what is left is the claim, one byte read and an addition.
  assert.ok(far.parts < known.parts + 30, `${shown(far)}; the claim and a number leave ${known.parts}`);
});

// ---- A function made is specialized where it is made.
//
// During a specialization, the body of each function made is evaluated with its parameters unknown,
// under a budget of its own, and one that does not fit stays as written.

/** A function that makes a function, specialized: the steps that took, and a call of what each version makes. */
const madeWhereMade = (name: string, user: string, text: string, x: string): { ends: boolean; steps: number; original: { answer: string; steps: number }; made: { answer: string; steps: number } } => {
  const { k, member } = kernelWith();
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member(name), k.bits(b)]), { steps: 1e6 });
  const called = (f: Value): { answer: string; steps: number } => {
    const r = k.evaluate(k.expression(member(user), [f, member(text), member(x)]), { steps: 1e6 });
    const v = k.current(r.value);
    return { answer: k.kind(v) === "bits" ? Buffer.from(k.bitsOf(v).bytes).toString("hex") : k.kind(v), steps: r.steps };
  };
  const ends = k.kind(k.current(done.value)) === "composed-function";
  return { ends, steps: done.steps, original: called(member(name)), made: ends ? called(done.value) : { answer: "none", steps: 0 } };
};
/**
 * The same, from an entry: the maker and the function that uses what it makes are under one function,
 * and that function is specialized. Since no function is specialized where it is made,
 * a function made is made fast where its call is met.
 */
const madeFromEntry = (name: string, user: string, text: string, x: string): ReturnType<typeof madeWhereMade> => {
  const { k, member } = kernelWith();
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const entry = k.evaluate(k.expression(member("under_entry"), [member(name), member(user)]), { steps: 1e6 }).value;
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [entry, k.bits(b)]), { steps: 1e6 });
  const called = (f: Value): { answer: string; steps: number } => {
    const r = k.evaluate(k.expression(f, [member(text), member(x)]), { steps: 1e6 });
    const v = k.current(r.value);
    return { answer: k.kind(v) === "bits" ? Buffer.from(k.bitsOf(v).bytes).toString("hex") : k.kind(v), steps: r.steps };
  };
  const ends = k.kind(k.current(done.value)) === "composed-function";
  return { ends, steps: done.steps, original: called(entry), made: ends ? called(done.value) : { answer: "none", steps: 0 } };
};
const shownMade = (m: ReturnType<typeof madeWhereMade>): string => `specializing took ${m.steps} steps; a call of what it makes takes ${m.made.steps} steps where the original's takes ${m.original.steps}`;

for (const [what, name, user, most] of [
  ["handed back, holding the body's unknown", "made_handed", "made_use", 30],
  ["written in a structure, holding nothing unknown", "made_in_structure", "made_use_structure", 30],
  ["that reads values of the body around it, first needed inside it", "made_around", "made_use", 30],
  ["that reads a value of the body around it which takes more steps than the function's own budget", "made_around_long", "made_use", 60],
] as const) {
  test(`a function made in the body, ${what}, is made fast from an entry that holds its maker and its use`, (t) => {
    const m = madeFromEntry(name, user, "made_text", "made_number");
    t.diagnostic(shownMade(m));
    assert.ok(m.ends, "specializing does not end");
    assert.equal(m.made.answer, m.original.answer);
    // As written, each of these calls takes more than 80 steps.
    assert.ok(m.original.steps > 80 && m.made.steps < most, shownMade(m));
  });
}

test("a function made in the body that calls itself by its name: what is made answers as the original, and no slower", (t) => {
  for (const text of ["made_text", "made_blanks"]) {
    const m = madeWhereMade("made_calls_itself", "made_use", text, "made_zero");
    t.diagnostic(shownMade(m));
    assert.ok(m.ends, "specializing does not end");
    assert.equal(m.made.answer, m.original.answer);
    assert.ok(m.made.steps <= m.original.steps, shownMade(m));
  }
});

test("a function made whose body does not fit its own budget stays as written, and the whole is still specialized", (t) => {
  const m = madeWhereMade("made_too_long", "made_use", "made_text", "made_number");
  t.diagnostic(shownMade(m));
  assert.ok(m.ends, "specializing does not end");
  assert.equal(m.made.answer, m.original.answer);
  // The function's own budget is 2,000 steps: no more is spent on it, and a call still does the work.
  assert.ok(m.steps < 2_100, shownMade(m));
  assert.ok(m.made.steps > 2_000, shownMade(m));
});

// ---- What is left, fit to be a function's body and a module's.

test("a value of the body that a function written in it uses once is worked out once, not at every call of the function", (t) => {
  // What is left binds a value used more than once in a block and writes one used once where it is used. A use
  // inside a function written in what is left is a use at every call of it. Written inside the function, such
  // a value would be worked out three times by three calls.
  const m = madeWhereMade("shared_once", "shared_use", "made_blanks", "made_number");
  t.diagnostic(shownMade(m));
  assert.ok(m.ends, "specializing does not end");
  assert.equal(m.made.answer, m.original.answer);
  assert.ok(m.made.steps <= m.original.steps, shownMade(m));
});

test("a branch that always refuses is left as the expression that refuses: a module is made of the function specialized", () => {
  // What a specialization leaves held the refutation a branch came to, as a value. A module's function holds no
  // refutation: it has no content. The branch is now written as it was written.
  const { k, member } = kernelWith();
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("refuses"), k.bits(b)]), { steps: 1e6 }).value;
  assert.equal(k.kind(k.current(made)), "composed-function");
  assert.notEqual(k.current(made), k.current(member("refuses")), "the function as written was given back");
  assert.match(k.moduleOf(k.module(made, 0, [{ role: "input", name: "t" }])) ?? "", /^sha256:/);
  // A text that begins with a blank, and one that does not: that one is refused, with the reason written.
  for (const text of ["made_text", "case_blank_given_1"]) {
    const answers = [member("refuses"), made].map((f) => {
      const v = k.current(k.evaluate(k.expression(f, [member(text)]), { steps: 1e6 }).value);
      return k.kind(v) === "bits" ? Buffer.from(k.bitsOf(v).bytes).toString("hex") : `${k.kind(v)} ${k.reasonOf(v) ?? ""}`;
    });
    assert.equal(answers[1], answers[0]);
  }
});

test("a function written in a structure that reads the structure by its name is specialized, and answers as the original", (t) => {
  for (const x of ["made_zero", "made_number"]) {
    const m = madeWhereMade("self_named", "self_use", "made_text", x);
    t.diagnostic(shownMade(m));
    assert.ok(m.ends, "specializing does not end");
    assert.equal(m.made.answer, m.original.answer);
  }
});

test("a specialized instance may read a value of the body that calls a function of the body's block by its name", () => {
  // In `next/ext/lib/allegretto.alg`, `wide` is a value of the module's body: a call of an import, handed
  // a function made that calls `widely` by its name. `between("(", inside, ")")` is a specialized
  // instance, and reads `wide`. A call left goes by the function's name, and the name `widely` of a block
  // evaluated in one body is read from another. No smaller text was found that makes the instance.
  const file = "next/ext/lib/allegretto.alg";
  const e = emitted(fs.readFileSync(file, "utf8"), file);
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 5_000_000);
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [load(k, e.program, prims), k.bits(b)]), { steps: 1e8 });
  assert.equal(k.kind(k.current(made.value)), "composed-function");
});

test("a value of a block that nothing needed is written out with its names tied: a module is made of what is left", (t) => {
  // The function made does not fit its budget and stays as written. It calls `picked`, which nothing has
  // opened, and `picked` reads `kept`, which nothing has needed. So `kept` is still as the block wrote it:
  // a structure that names `first`. Written out so, with `first` a free name, the kernel would make no
  // module of the function. The module of `next/ext/lib/analysis.alg` has such a value.
  const { k, member } = kernelWith();
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("unread"), k.bits(b)]), { steps: 1e6 }).value;
  assert.equal(k.kind(k.current(made)), "composed-function");
  assert.match(k.moduleOf(k.module(made, 0, [{ role: "input", name: "t" }])) ?? "", /^sha256:/);
  const m = madeWhereMade("unread", "made_use", "made_text", "made_number");
  t.diagnostic(shownMade(m));
  assert.equal(m.made.answer, m.original.answer);
});

// ---- A function made knows the facts in force where it is written.

for (const [what, name] of [
  ["in a branch knows the branch's condition", "knows_branch"],
  ["after a claim knows the claim", "knows_claim"],
  ["bound in a block in a branch knows the branch's condition", "knows_block_in_branch"],
] as const) {
  test(`a function made ${what}`, (t) => {
    // Without the knowledge the function made tests the condition again at every call and keeps
    // both branches: a call of it takes 21 or 22 steps. Knowing it, the test and the other branch are gone.
    // From an entry that holds the maker and its use: the call of the function made is opened
    // in the branch, where the condition is known.
    const m = madeFromEntry(name, "made_use", "made_text", "made_number");
    t.diagnostic(shownMade(m));
    assert.ok(m.ends, "specializing does not end");
    assert.equal(m.made.answer, m.original.answer);
    assert.ok(m.made.steps < 16, shownMade(m));
  });
}

test("a function bound in a block knows what was known where the block is, not where its name is first read", (t) => {
  // `g` is written where nothing is known of the text, and its name is first read in a branch that
  // knows the text begins with a blank. Made knowing that, it would answer wrongly from the other branch.
  for (const text of ["made_text", "case_blank_given_1"]) {
    const m = madeWhereMade("knows_block", "made_use", text, "made_number");
    t.diagnostic(shownMade(m));
    assert.ok(m.ends, "specializing does not end");
    assert.equal(m.made.answer, m.original.answer);
  }
});

const [JOINED_TWICE, JOINED_IN_BRANCHES] = [16, 42];

// ---- A use carried into branches, equal expressions joined, an instance written in.

test("a use of a choice between two known values is carried into its branches", (t) => {
  // Before, the function made built the structure of the branch taken and read `ok` and `at` from it: 36 steps over the three arguments.
  const m = measure("carried", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= 25, shown(m));
});

test("a use is carried only where each branch comes to a value", (t) => {
  // One branch has no `at`. Read under the test of `ok` it is never missed; read with no test, the branch without it is refuted as the original is.
  for (const name of ["carried_missing", "carried_twice", "carried_unguarded"] as const) {
    const m = measure(name, 100_000);
    t.diagnostic(`${name}: ${shown(m)}`);
    assert.ok(m.ends && m.same, `${name}: ${shown(m)}`);
  }
});

test("equal expressions left in one body are worked out once", (t) => {
  // Before, the product read the byte twice: 24 steps over the two arguments. Two in the two branches of a test stay two: each is worked out at most once, 42 steps over the three arguments.
  const [twice, branches] = [measure("joined_twice", 100_000), measure("joined_in_branches", 100_000)];
  t.diagnostic(`${shown(twice)}; ${shown(branches)}`);
  assert.ok(twice.ends && twice.same && branches.ends && branches.same, `${shown(twice)}; ${shown(branches)}`);
  assert.ok(twice.made <= JOINED_TWICE && branches.made <= JOINED_IN_BRANCHES, `${shown(twice)}; ${shown(branches)}`);
});

test("an argument that is an expression, used twice by a specialized instance, is not written in twice", (t) => {
  // An instance that does not call itself is written in where it is called (the experiment `interpreter` measures it).
  // Written in here, the byte would be read twice for each square.
  const m = measure("written_in_twice", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= 30, shown(m));
});

// `PART_SAME_SHAPE`: the entry `h` of the structure handed on is `byte(c.text, at)`, the expression the
// condition tests, and nothing reads it. Unfolded, it is the condition's own expression, the two are worked
// out once, and holding the one value costs a step each turn: 52.
const [PART_KNOWN, PART_SAME_SHAPE, PART_GROWS, SYMBOL_KNOWN] = [72, 52, 100, 72];

// ---- A structure known in part, and a symbol that is known.

test("a structure made anew with an unknown in it is known in its other entries where it is handed on", (t) => {
  // The context holds the text beside the rules. Before, handed to a function it was unknown whole, and the rules
  // were looked up by name at every turn: 143 steps over the four arguments. One written by hand takes 102.
  const m = measure("part_known", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= PART_KNOWN, shown(m));
});

test("a structure known in part that keeps its shape from call to call closes the loop", (t) => {
  // The structure handed on has the entries it had, the same ones known. Unknown whole, a run took 59 steps over the two arguments.
  const m = measure("part_same_shape", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= PART_SAME_SHAPE, shown(m));
});

test("a structure that grows from call to call is not known in part for every size", (t) => {
  // Without the bound an instance is made for each size the structure reaches: this specialization did not end in two
  // minutes, and it ends in 42 steps. The count held is the steps `specialize` takes.
  const m = measure("part_grows", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.steps <= PART_GROWS, shown(m));
});

test("a symbol that is data is a known argument", (t) => {
  // Before, a symbol was never known to a specialized instance, and each rule was looked up by its name at a run: 132 steps over the four arguments.
  const m = measure("symbol_known", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= SYMBOL_KNOWN, shown(m));
});


test("a choice of true where a comparison holds and false where it does not is the comparison", (t) => {
  // Before, the inner choice was left as a choice: 23 steps over the three arguments, and 22 parts.
  const m = measure("truth_of_comparison", 100_000);
  t.diagnostic(shown(m));
  assert.ok(m.ends && m.same, shown(m));
  assert.ok(m.made <= 21 && m.parts <= 18, shown(m));
});

// ---- A specialized instance written out is not specialized again.

test("a search of a structure that is not known ends the same called from a function written in place as called directly", (t) => {
  // Before the mend the second did not end in any budget tried: the instance of the search, written out in the
  // block of the function made in place, was specialized again where that block was evaluated, and its call to
  // itself made a new instance there, knowing two facts more at each turn.
  const [direct, inPlace] = [measure("member_direct", 2_000), measure("member_in_place", 2_000)];
  t.diagnostic(`${shown(direct)}; in place: ${shown(inPlace)}`);
  assert.ok(direct.ends && direct.same, shown(direct));
  assert.ok(inPlace.ends && inPlace.same, shown(inPlace));
});

// ---- A call is a call of the function itself only where it is written in that function's body.

test("a function handed an argument that calls it is not taken for one that calls itself", () => {
  // `byte` calls no function of the program. Its second argument here is a call of `blank`, which calls `byte`.
  // An argument is evaluated when it is first needed, and that is inside `byte`'s body: the call of `byte`
  // written in `blank` is met while `byte` is being opened. It is not `byte` calling itself, and goes to no
  // instance: a value put off is evaluated among the calls that were open where it was written.
  const program = [
    "capability output",
    "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
    "blank(t, at) => blank_on(t, at, byte(t, at))",
    "blank_on(t, at, b) => if b == 32 then blank(t, at + 1) else at",
    "export peek = t => if byte(t, 0) == 32 then byte(t, blank(t, 1)) else 0 - 1",
    "",
  ];
  const e = emitted(program.join("\n"), "next/ext/lib/self_call_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const peek = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === "peek")![1];
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  // The line each function an instance is made of was written on: `byte` is on line 2 and `blank` on line 3.
  const instancesOf: number[] = [];
  k.observe((seen) => {
    if (seen.kind === "specializing" && seen.did.what === "instance") instancesOf.push(k.placeOf(seen.did.function)?.start.line ?? -1);
  });
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [peek, k.bits(b)]), { steps: 1e7 }).value;
  k.observe(undefined);
  assert.equal(k.kind(k.current(made)), "composed-function");
  assert.ok(instancesOf.includes(3), `blank calls itself, and no instance of it was made: ${instancesOf.join(",")}`);
  assert.ok(!instancesOf.includes(2), `an instance was made of byte, which does not call itself: ${instancesOf.join(",")}`);
  for (const text of ["  x", " ", "x", "    "]) {
    const answers = [peek, made].map((f) => Buffer.from(k.bitsOf(k.current(k.evaluate(k.expression(f, [k.bits(new TextEncoder().encode(text))])).value)).bytes).toString("hex"));
    assert.equal(answers[1], answers[0], JSON.stringify(text));
  }
});

// ---- Two known structures whose entries are alike are the same argument.

test("a call handed a structure like one handed before goes to the instance made for that one", () => {
  // `skip` calls itself, so each call of it from `f` goes to an instance, and an instance made before serves
  // a call whose known arguments are the same. A structure written in a body is made again each time the body
  // is evaluated. Two of them are compared entry by entry, so the two empty lists share one
  // instance and the two structures with entries alike share another; the structure whose entry differs
  // keeps its own.
  const program = [
    "capability output",
    "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
    "skip(t, at, kept) => if byte(t, at) == 32 then skip(t, at + 1, kept) else if count(kept) == 0 then at else at + kept.a",
    "export f = t => skip(t, 0, []) + skip(t, 1, []) + skip(t, 2, {a: 1, b: 2}) + skip(t, 3, {a: 1, b: 2}) + skip(t, 3, {a: 5, b: 2})",
    "",
  ];
  const e = emitted(program.join("\n"), "next/ext/lib/alike_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const f = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === "f")![1];
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  // The line each function an instance is made of was written on: `skip` is on line 3.
  const instancesOf: number[] = [];
  k.observe((seen) => {
    if (seen.kind === "specializing" && seen.did.what === "instance") instancesOf.push(k.placeOf(seen.did.function)?.start.line ?? -1);
  });
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 1e7 }).value;
  k.observe(undefined);
  assert.equal(k.kind(k.current(made)), "composed-function");
  assert.deepEqual(instancesOf, [3, 3, 3], "one instance of skip for the empty lists, one for the structures alike, one for the structure that differs");
  // The structure that differs is not served by the instance of another: the answers are the function's own.
  for (const text of ["  x", " ", "x", "", "     "]) {
    const answers = [f, made].map((g) => Buffer.from(k.bitsOf(k.current(k.evaluate(k.expression(g, [k.bits(new TextEncoder().encode(text))])).value)).bytes).toString("hex"));
    assert.equal(answers[1], answers[0], JSON.stringify(text));
  }
});

// ---- In a value evaluated after the body is done, only a function in a ring of calls stays a call.

test("in an entry nothing read, a function in no ring of calls is unfolded and a ring of functions is not", () => {
  // Nothing reads the entries of the structure `f` gives while its body is specialized: they are evaluated
  // after. `most` and `byte`,
  // which are in no ring of calls, are unfolded there: no instance of either is made. `even` and `odd` call
  // each other, and stay calls.
  const program = [
    "capability output",
    "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))",
    "most(a, b) => if a > b then a else b",
    "even(n) => if n == 0 then 1 else odd(n - 1)",
    "odd(n) => if n == 0 then 0 else even(n - 1)",
    "export f = t => {top: most(byte(t, 0), byte(t, 1)), turn: even(byte(t, 0))}",
    "",
  ];
  const e = emitted(program.join("\n"), "next/ext/lib/ring_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const f = k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === "f")![1];
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, 100_000);
  // The line each function an instance is made of was written on: `byte` is on line 2, `most` on 3, `even` on 4, `odd` on 5.
  const instancesOf: number[] = [];
  k.observe((seen) => {
    if (seen.kind === "specializing" && seen.did.what === "instance") instancesOf.push(k.placeOf(seen.did.function)?.start.line ?? -1);
  });
  const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 1e7 }).value;
  k.observe(undefined);
  assert.equal(k.kind(k.current(made)), "composed-function");
  assert.ok(!instancesOf.includes(2) && !instancesOf.includes(3), `byte or most stayed a call, to an instance: ${instancesOf.join(",")}`);
  assert.ok(instancesOf.includes(4) || instancesOf.includes(5), `even and odd call each other, and no instance of either was made: ${instancesOf.join(",")}`);
  const entry = (v: Value, name: string): string => Buffer.from(k.bitsOf(k.current(k.evaluate(k.entriesOf(k.current(v)).find(([key]) => key !== null && k.symbolName(key) === name)![1]).value)).bytes).toString("hex");
  // Each text has a first byte: `even` of the -1 an empty text gives does not end.
  for (const text of ["ab", "ba", "a", "\u0000b"]) {
    const gave = [f, made].map((g) => k.evaluate(k.expression(g, [k.bits(new TextEncoder().encode(text))])).value);
    for (const name of ["top", "turn"]) assert.equal(entry(gave[1], name), entry(gave[0], name), `${JSON.stringify(text)}, ${name}`);
  }
});

// ---- A refutation reached through a field read (docs/plans/refutations-kept.md).
//
// `carried` needs the value it reads. Each function here reads a field of a value that adds a number to the
// argument: handed a text, the function as written is refuted. A rule answers each read while the function
// is specialized, and the function made must be refuted on a text all the same.

const READS = {
  "a field written in view": "carried(mark(x + 1, 7), `mark, 0)",
  "what an instance gives back": "carried(bump(x), `mark, 0)",
  "what a function that calls itself gives back": "carried(turns(x, x), `mark, 0)",
  "an entry by its place": "carried([mark(x + 1, 7)][0], `mark, 0)",
  "what both branches carry": "carried(if x + 1 == 5 then mark(1, 7) else mark(2, 7), `mark, 0)",
  "an answer that decides a choice": "(v => if carried(v, `mark, 0) == 7 then 7 else v)(mark(x + 1, 7))",
} as const;

Object.entries(READS).forEach(([name, body], at) => {
  test(`a field read answered by a rule keeps the refutation of the value read: ${name}`, () => {
    const text = [
      "import rules",
      "mark = register(`mark, rules.nothing)",
      "bump(v) => mark(v + 1, 7)",
      "turns(v, n) => if n == 0 then mark(v + 1, 7) else turns(v, n - 1)",
      `export f(x) => ${body}`,
      "",
    ].join("\n");
    const e = emitted(text, `next/ext/lib/read_kept_${at}.alg`);
    if ("findings" in e) throw new Error(e.findings.join("; "));
    const k = createKernel();
    const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
    const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
    for (const r of e.imports) load(k, r, prims);
    const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), []), { steps: 1e7 }).value);
    const f = k.current(k.evaluate(k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === "f")![1]).value);
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, 20_000);
    const made = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 1e7 }).value;
    assert.equal(k.kind(k.current(made)), "composed-function");
    const four = new Uint8Array(8);
    four[7] = 4;
    for (const g of [f, made]) {
      const [onNumber, onText] = [k.evaluate(k.expression(g, [k.bits(four)]), { steps: 1e6 }), k.evaluate(k.expression(g, [k.bits(new TextEncoder().encode("no"))]), { steps: 1e6 })];
      assert.equal(onNumber.refuted, false);
      assert.equal(k.bitsOf(k.current(onNumber.value)).bytes[7], 7);
      assert.equal(onText.refuted, true, g === f ? "as written" : "the function made");
    }
  });
});

// ---- A field that holds a symbol (B-235).
//
// A rule that answers a field read from a value that carries the field hands the answer on as data. A symbol
// handed on bare was put into the function made as a name: "the name a is bound by no block around it".

const SYMBOLS = {
  "what both branches carry": "carried(if x + 1 == 5 then mark(1, `a) else mark(2, `a), `mark, `none)",
  "what an instance gives back": "carried(named(x), `mark, `none)",
  "an answer that decides a choice": "(v => if carried(v, `mark, `none) == `a then `a else `none)(named(x))",
} as const;

Object.entries(SYMBOLS).forEach(([name, body], at) => {
  test(`a field read answered with a symbol makes a function that answers the symbol: ${name}`, () => {
    const text = ["import rules", "mark = register(`mark, rules.nothing)", "named(v) => mark(v + 1, `a)", `export f(x) => ${body}`, ""].join("\n");
    const e = emitted(text, `next/ext/lib/read_symbol_${at}.alg`);
    if ("findings" in e) throw new Error(e.findings.join("; "));
    const k = createKernel();
    const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
    const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
    for (const r of e.imports) load(k, r, prims);
    const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), []), { steps: 1e7 }).value);
    const f = k.current(k.evaluate(k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === "f")![1]).value);
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, 20_000);
    const specialized = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(b)]), { steps: 1e7 });
    assert.equal(specialized.refuted, false, specialized.refuted ? k.reasonOf(specialized.value) : "");
    const made = k.current(specialized.value);
    assert.equal(k.kind(made), "composed-function");
    const four = new Uint8Array(8);
    four[7] = 4;
    for (const g of [f, made]) {
      const [onNumber, onText] = [k.evaluate(k.expression(g, [k.bits(four)]), { steps: 1e6 }), k.evaluate(k.expression(g, [k.bits(new TextEncoder().encode("no"))]), { steps: 1e6 })];
      assert.equal(onNumber.refuted, false);
      assert.equal(k.symbolName(k.current(onNumber.value)), "a");
      assert.equal(onText.refuted, true, g === f ? "as written" : "the function made");
    }
  });
});
