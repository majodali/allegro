# The specializer

This chapter states how the kernel of the new tree specializes a
function, as it is built in the machine: `next/kernel/machine.ts`
and the files of its parts beside it, of which
`next/kernel/machine-specializer.ts` and
`next/kernel/machine-rules.ts` hold most of it. Each rule is
in the present tense and names what holds it: a test, cited by its
title and its file, or a case, cited by its name. The cases are in
`next/ext/standard/specialization-cases.ts`, and one test runs
them all.

Three files are named so often that they are written short:

| Short | File |
|---|---|
| the specializer's tests | `next/ext/specialize.test.ts` |
| the typed tests | `next/ext/standard/specialized.test.ts` |
| the kernel's tests | `next/kernel/kernel-specializing.test.ts` |

What is ruled and not built is not stated here. Section 15 says
where it is listed.

## 1. Evaluating unknowns

The kernel has one evaluator. A run and a specialization are the
same evaluation, and differ in what is known.

<a id="def-unknown"></a>
An **unknown** is a value the evaluation does not have. There are
two kinds:

- an unknown that **arrives** is a value someone may still give,
  as the answer of an effect; the evaluation waits for it;
- an unknown that **does not arrive** is a parameter of the
  function being specialized. Nothing will give it while the
  specialization lasts.

An expression whose parts are all known is evaluated. An
expression with a part that does not arrive is **left**: it stands
in what the evaluation gives, with its known parts worked out.

<a id="def-specialize"></a>
`specialize(f, budget)` evaluates the body of `f` with its
parameters unknown, and gives a function of those parameters. The
function given is the **function made**. It answers as `f` answers
for every argument.

Held by, in the specializer's tests: "a power with a known
exponent is left with no call and no test of the exponent"; "a
known program run on an unknown number is left as the program's
own arithmetic".

## 2. Applying a function

A call is evaluated by evaluating the function's body. There is no
other way a function is applied.

**At a run**, the arguments are not put into the body. The call
makes one scope that holds each parameter's value, and the body is
evaluated as written. A parameter is looked up when it is
evaluated. A parameter handed on as an argument is the value the
call was given, evaluated once. A function written in a body has
the call's arguments put into it once for each call, so a function
is a closed value.

**In a specialization**, a call puts its arguments into the body
at once. The rules that learn from an expression read expressions
that stand by themselves.

`apply(f, arguments)` is a primitive of the kernel. It gives what
`f` gives applied to the entries of `arguments` that have no key.
An entry is evaluated only where the function needs it. A wrong
number of entries refuses as a call written out does. A
specialization opens `apply(f, arguments)` where `f` and the
number of entries are known.

Held by, in the kernel's tests: "a parameter handed on as an
argument, bound in a block, or written as an entry is what the
call was given"; "a function made in a call holds what that call
was given, after the call and beside another call's"; "a function
handed to itself keeps its parameters: each call has its own
arguments". In `next/kernel/apply.test.ts`: "it gives what
`f(args[0], …)` gives: a primitive function, a composed one and a
kernel primitive"; "an entry is evaluated only where the function
needs it"; "too few or too many refuses as an application written
out does"; "specializing opens the application where the function
and the number of entries are known".

## 3. Specialization rules

**Where one begins.** A specialization begins where `specialize`
is applied, and nowhere else. A run starts none. A function met as
a value during a specialization stays as written. A call of it met
there is opened or sent to an instance (section 5).

**How one ends.** A specialization ends in one of three ways:

| Outcome | What is given |
|---|---|
| made | the function made |
| the budget reached | a failure, which is no function |
| refuted | the refutation, where the body refutes whatever its parameters are |

A specialization is all or nothing under its budget. Applying the
failure refuses: "what is applied is no function".

**Strictness.** The forms of a function that calls itself are
handled one by one (section 9). A form that is not handled throws
a fault of the kernel. It is not specialized in some weaker way.
Each form handled has a case.

**The measure.** A count of steps is reported only beside a check
that the answers are the same. A function made is measured against
the function as written and against a function written by hand for
speed, and the three answer alike before any count is read.

**What is reported.** An evaluation that specialized reports five
counts: the calls met, the steps taken, the instances made, the
parts left, and the parts of the function as written out.

Held by, in the specializer's tests: "a power with an exponent of
a thousand is opened whole, and what is made runs". In the kernel's tests: "a
refutation inside a branch stays in the branch, and a body refuted
whatever its parameters refutes the specialization". In the typed
tests: "a function that calls a function already specialized is
specialized within its budget, and answers as written"; "functions
specialized one over another, four deep, each fit the budget: the
steps do not grow with the depth". The measure is held by
`next/ext/experiments.test.ts`.

## 4. Evaluating ahead

A specialization evaluates **ahead**: it evaluates what a run
would evaluate later, without performing anything.

- Both branches of a conditional whose condition is not decided
  are evaluated.
- No effect is performed. An effect is left.
- What is left is final: it is the body of the function made.

<a id="def-fact"></a>
**Facts.** A **fact** is a record the specialization holds of what
an expression left comes to. A fact is **in force** for a stretch
of the evaluation: a branch, what follows a claim, or the body of
an instance.

- Each branch is evaluated with its condition in force: true in
  one, false in the other.
- A comparison with a known value puts the value in force. Where
  `x == 3` held, `x` is `3`, and a test of `x` against another
  value is decided.
- Equality reads the same either way round, and what is learnt of
  `!=` is learnt of `==`.
- What follows a claim is evaluated with the claim in force. A
  claim made again is decided. A test of what was claimed is
  decided. A claim teaches only what it claims, and only what
  follows it.
- What is known of one argument is known of another only where the
  two are one expression.

**Values made under a fact.** A value made while a fact is in
force, and not known, still rests on the fact: it is reached only
where the fact holds, and it is not worked out again knowing
nothing. A value written before a conditional is worked out in
each branch with what the branch knows.

**Values of the program.** A value of the program that is first
needed during a specialization is the program's still. Its
functions are not taken for functions written in the body.

Held by, in the specializer's tests: "a value written before a
conditional is worked out in each branch with what the branch
knows"; "equality is the same either way round, and what is
learned of `!=` is learned of `==`"; "where an equality with a
known value held, the other side is that value: tests of it with
other values are decided"; "a condition that is an inequality:
what it teaches is learned of the equality"; "what is known of one
argument is known of another only where the two are one
expression"; "what follows a claim is evaluated knowing the claim:
a test of what was claimed is decided"; "a claim made again after
it was made is decided while specializing, either way round"; "a
claim teaches only what it claims: a test of something else is
left"; "a claim teaches what follows it and nothing beside it"; "a
value made after a claim, and not known, still rests on the claim:
it is not worked out again knowing nothing"; "a value of the
program first needed while a function is specialized is the
program's still"; "a value of the program first needed under a
condition not decided is known, and decides what rests on it".

## 5. Calls

A call met in a specialization is opened, sent to an instance, or
left.

<a id="def-opened"></a>
**Opened.** A call is **opened** where its function's body is
evaluated in place, with the arguments put in. A call of a
function that is not being opened already is opened, whatever is
known of its arguments and under whatever conditions. So a
function that does not come to call itself is always opened.

**Sent to an instance.** A call is sent to a specialized instance
(section 6) in three cases:

1. The function is being opened already, and the call stands under
   a condition that was not decided when the function was opened.
   This is a function that calls itself.
2. The function is an instance written out by an earlier
   specialization, and the call stands under a condition not
   decided. Under a decided condition it is opened.
3. The call is in a value evaluated after the body is done, and
   its function is in a ring of calls: functions that call each
   other round to the first, read from their bodies as written.

A call under a decided condition inside an instance is opened and
makes no instance.

**A call of the function itself** is told by where it is written:
inside the body of the function it calls, counting bodies opened
on the way. Where it is evaluated plays no part. A function handed
an argument that calls it is not a function that calls itself.

**Left.** A call sent to an instance written out stays a call of
that instance where it knows nothing more than the instance was
made knowing.

Held by, in the specializer's tests: "inside a specialized
instance, a call under a decided condition is opened and makes no
specialized instance"; "after a value of the program is worked
out, the conditions around count again: the call that follows goes
to a specialized instance"; "a function handed an argument that
calls it is not taken for one that calls itself"; "in an entry
nothing read, a function in no ring of calls is unfolded and a
ring of functions is not"; "a power with an exponent of twenty
thousand is opened whole, and what is made runs". In the typed
tests: "a function that calls a function already specialized is
specialized within its budget, and answers as written".

## 6. Instances

<a id="def-instance"></a>
A **specialized instance**, or instance, is a copy of a function's
body evaluated for what a call knows. It is bound to a name in the
block of the function made, and calls of it are calls by that
name.

**What an instance knows.** An instance is first made knowing
nothing of its parameters. Its body is evaluated, and what the
body asks of each parameter is recorded. A later call is matched
on the answers to those questions alone. Where a call knows an
answer the first instance was made without, an instance is made
beside the first, knowing it. An instance made with one knowledge
is never called where another applies.

**Known arguments.** An argument is known to an instance where it
is a value that was there before the specialization began.

- A value made during the specialization is kept by a call of the
  function itself only where it equals what the open call was
  given.
- A symbol that is data is a known argument.
- Two known arguments are the same where they are one value, or
  bits alike, or structures with the same keys in the same order
  whose entries are the same in turn. A call handed a structure
  like one handed before goes to the instance made for that one.
- A value that carries a field is not the same known argument as
  its bits without the field.

<a id="def-known-in-part"></a>
**A structure known in part.** A structure made during the
specialization that holds something unknown is **known in part**:
its shape and its known entries are known. Each unknown entry is
an unknown of the instance, and the call hands that entry over. A
structure that keeps its shape from one call to the next is known
in part in each. A structure that grows from call to call is not.

**Field facts at a call.** An argument that is not known, and that
a writer of a field was applied to in view, carries what the
writer wrote into the instance. So the instance is made knowing
the field, and what the body reads of it is decided.

Held by, in the specializer's tests: "a value made anew and handed
down unchanged stays known in the specialized instance"; "a symbol
that is data is a known argument"; "a call handed a structure like
one handed before goes to the instance made for that one"; "a
structure made anew with an unknown in it is known in its other
entries where it is handed on"; "a structure known in part that
keeps its shape from call to call closes the loop"; "a structure
that grows from call to call is not known in part for every size";
"a function reached from both branches of a test its body makes
again gets an instance for each outcome"; "a specialized instance
reached from both branches of a test is evaluated knowing neither
outcome"; "a function that walks a text is not made again for each
thing known of each place it has passed". In
`next/kernel/fields.test.ts`: "specializing, a known argument that
carries a field is not the same known argument as its bits: each
has a specialized instance of its own". In the typed tests: "a
field a value carries in view is known in the instance a call of
it is sent to".

## 7. Facts

<a id="def-field-fact"></a>
A **field fact** says of a value that is not known what it carries
in a field. In the standard language the field is `type`, and a
field fact is what makes a method known before the value is.

**One place is asked.** The specialization asks what is known in
one function, and nowhere else. Three questions are asked there:

1. what an expression left comes to;
2. what a value that is not known carries in a field;
3. what every entry of a structure carries in a field.

An answer is a value, with the facts it rests on, or nothing.
Nothing is always a right answer. A value given as an answer was
there before the specialization began, so it cannot change.

<a id="def-specializer-rule"></a>
**Rules.** A **rule** is a function of a question that gives an
answer or nothing. The rules are one table, tried in order. Each
has a name, and the trace names the rule that answered.

| Rule | What it says |
|---|---|
| what an instance gives back | the answer of a call of a specialized instance carries what the instance's body was found to give |
| a field written in view | a value a writer of the field was applied to carries what the writer wrote, whatever the value comes to |
| a fact in force | what a branch, a claim or the call an instance was made for put in force of exactly this |
| a field a value carries | a value that is known carries what it carries |
| what every entry carries | every entry of a structure carries in a field what each place its entries come from carries there alike |
| an entry by its place | an entry read of a structure carries in a field what every entry of the structure carries there |
| what both branches carry | a conditional not decided carries in a field what both its branches carry there alike; a branch refuted takes nothing away |

A rule is held to four things: it is right; it ends, and searches
for nothing; it says what its answer rests on; and it is told.

No rule knows anything of numbers, of comparisons beyond equality
with a known value, or of belonging to a type.

**Inside an instance.** The facts in force in the body of an
instance are those the instance was made knowing and those learnt
in that body. What was in force around the call is set aside.

**Exact type.** A value's exact type is known where a field fact
gives its `type`. Then a method of that type is found while
specializing, and its body is opened. A value of which only a
conforming type is known keeps the search for its method at each
call. The two terms are defined in the chapter on the type system,
which comes before this one: [exact type](../standard/types.md#def-exact-type).

Held by, in the typed tests: "a field written on a value that is
not known is known: the method is found and the answer's claim
decided while specializing"; "a call that knows the exact type of
an argument finds the method while specializing, with no type
written on the value"; "a field a value carries in view is known
in the instance a call of it is sent to"; "a value of a type a
generic type gives, made in view: the type is applied while
specializing and the member is read with no search". The third
question is held by the cases `any entry of a list written` and
`any entry of one list or another`. That a rule is told is held,
in `next/ext/standard/specialization-case.test.ts`, by "a trace is
whole: each specialization begun is ended, each instance begun is
done, and the steps never go down".

## 8. Joining branches

<a id="def-join"></a>
The **join** of two branches is what both give alike. It is the
only way two branches are put together.

- A field one branch gives and the other does not is not given.
- A branch that is refuted, or that refuses, gives no answer and
  takes nothing away from the other.
- A path that is a call of the instance itself takes nothing away.

<a id="def-field-set"></a>
**Sets.** Where both branches give a field with different values,
the join is the **set** of the values either gives, each once. A
set holds at most four values. Over four, the field is not known.
A read of a field is answered only by a set of one value. A read
that meets a set of two or more is told so, and is left.

**What is lost.** The join gives nothing, and what was known is
rightly lost, in these cases:

- the two branches give two types and more than four arise;
- an unknown is handed on bare, outside any structure with a fact
  about it;
- the value is the answer of an effect;
- the entries of a structure are of two types: nothing is said of
  every entry.

A type written that says less than what is known, as `Any`, is a
check and not knowledge: the set read off the branches is kept.

Held by the cases `grown` and `picked` (a set), `checked` (a type
written that says less), `entries of two types` and `a loop that
puts two types` (nothing said).

## 9. Recursion

**What an instance gives.** When the body of an instance is done,
what is left is read once by its shape. Nothing is evaluated. The
fields found, each with its set of values, are kept on the
instance. The rule "what an instance gives back" answers from
them.

The shapes read are: a known value; a field written; a conditional
not decided, which is the join; a part refuted, which gives no
answer; a call of an instance whose body is done; an unknown of
the instance; and one thing after another, which is what the last
gives.

**A function that calls itself.** While the body of an instance is
open, a question about what a call of that instance carries is
answered with nothing, and is noted. When the body is done and
gives something, and such a question was noted, the body is
evaluated once more, now with the answer. It is not evaluated a
third time.

**A known answer.** Where the body of an instance, done, left a
value that is known in full and was there before the
specialization, a call of the instance is that value. No call is
written.

**The forms handled.** Every body that calls its own instance is
read for its form:

| Form | What is done | Case |
|---|---|---|
| calls itself last, and gives one answer | left as a loop | `counted`, `walked` |
| builds its answer from the call's | left | `summed` |
| calls itself last, and its ending paths give a set | split | `picked`, `grown` |
| the same, with a claim around the call | the claim is left out of the loop, then split | `checked` |
| calls itself with two arguments changing places, of two types | the call inside is a call of another instance; left | `swapped` |

<a id="def-loop-split"></a>
**The split.** An instance whose ending paths give a set is
**split** in two. The body becomes the loop, and each ending path
gives a structure of the path's number and the unknowns the path
reads. A call from outside is the choice between the ending paths
by that number, each written as the body left it. The loop is
called once. So what follows the loop is evaluated once for each
ending path, knowing that path's value. The split is made only
where the ending paths give a set.

**What throws.** Three forms throw a fault: a call of the instance
from inside a function written in its body; a claim around the
call that reads an unknown of the instance; and a split loop
called where its answer is wanted. No test reaches them.

Held by the cases named in the table, and by the cases `built` and
`handed on`. In the typed tests: "a function made answers as
written where a branch gives a structure made of what it was
handed"; "a loop that counts from a number written is made knowing
its counter's type"; "a list built in a loop and read in another:
what is known of the list reaches the second loop".

## 10. Rewriting

The specialization rewrites what is left in six ways. Each leaves
a function that answers as the first.

1. **A use carried into a choice.** A primitive applied to a
   choice between two known values, on a condition not decided, is
   worked out for each branch. What is left is the choice between
   the two answers. It is done only where each branch comes to a
   value.
2. **A read carried into a choice.** A read by a known key, or a
   count, of a choice between two structures written out is the
   choice between what each holds.
3. **A call carried into a conditional.** Where a function opened
   in place read a field that met a set, and the argument read is
   a conditional not decided, the call is evaluated again for each
   branch. What is left is the conditional of the two.
4. **Equal expressions joined.** An expression left that has the
   content of one left before, in the same body, is that one. It
   is worked out once at a run.
5. **A comparison for a choice.** `if a == b then true else false`
   is `a == b`.
6. **An instance written in.** An instance that does not call
   itself has its body put where it is called, where it is called
   from one place or is small. An argument that is an expression
   is written in only where the body uses that parameter at most
   once.

Held by, in the specializer's tests: "a use of a choice between
two known values is carried into its branches"; "a use is carried
only where each branch comes to a value"; "equal expressions left
in one body are worked out once"; "a value that is not known and
is used four times stands once in what is left"; "a choice of true
where a comparison holds and false where it does not is the
comparison"; "an argument that is an expression, used twice by a
specialized instance, is not written in twice". The third is held
by the case `either`.

## 11. Writing out a function

The function made is a function inside a block. The block binds
each instance to a name, and each value the function holds. The
body and the instances call the instances by those names.

- An instance that nothing calls is not written.
- A structure or a function is written once. A value that holds
  itself is written under a name.
- A branch that always refuses is left as the expression that
  refuses, and not as the refutation it came to.
- A value of the body that a function written in the body uses is
  worked out once, outside that function.
- A value of a block that nothing needed is written with its names
  tied to the block.
- A value that carries a field whose value holds an unknown is
  written as the field's writer applied. A field with no unknown
  in it stays carried.

Held by, in the specializer's tests: "a known structure that holds
a function that holds the structure is written out once: the
specialization ends"; "a structure that holds itself and rests on
the parameter: the function made gives one whose entries are read
as the original's"; "a branch that always refuses is left as the
expression that refuses: a module is made of the function
specialized"; "a value of the body that a function written in it
uses once is worked out once, not at every call of the function";
"a value of a block that nothing needed is written out with its
names tied: a module is made of what is left"; "a structure wholly
known that holds a function of a block: the block is written out
all the same". In `next/kernel/fields.test.ts`: "a function
specialized whose answer carries a field worked out from what it
is given: each call writes the field".

## 12. Knowledge

What is known of a value that is not known is read off the
expression left, when something that consumes the value asks. It
is not carried along the path and it is not copied from one value
to another.

A question is answered by the head of the expression asked, from
one table. For the question of what every entry carries:

| Head | The answer comes from |
|---|---|
| a structure written out | its entries |
| an entry put | the entries of the structure put into, and what is put |
| a field written | the entries of what it is written on |
| a conditional not decided | one branch and the other, joined |
| a call of an instance | what the instance's body left |
| a parameter of an instance | the call the instance was made for |

So a list built in one loop and read in another is known in the
second by what the first loop puts: the second loop is made
knowing the type of each entry.

Held by the cases `any entry of a list written`, `any entry of one
list or another` and `built`; and in the typed tests, "a list
built in a loop and read in another: what is known of the list
reaches the second loop" and "an array made in view of a function
that claims its elements: the claim is decided while specializing,
and the pass over the elements is gone".

## 13. Observers

A host sets one observer on a kernel. The observer is told each
thing the evaluation does, in order, with the count of steps so
far. Without an observer nothing is put together and no step
changes.

**What is told of a specialization:**

| Told | Meaning |
|---|---|
| begun, ended | a specialization, and its outcome |
| met | a call, with what is known of each argument |
| left | a call left as a call, and why |
| sent | a call sent to an instance: made, made before, or open |
| instance, done | an instance begun, and its body as left with what it gives |
| again | the body of an instance evaluated once more |
| learnt, lapsed | a fact put in force, and the same fact leaving |
| used | a fact that answered, and the rule |
| field | a read of a field: answered or not, and the rule |

Each "learnt" has one "lapsed", nested as brackets are. Each
specialization begun is ended and each instance begun is done.
Listening changes nothing: the program prints the same in the same
steps.

**Pausing.** An observer may answer that the run pauses. The
kernel stops there, and the call returns as paused. The run is
advanced to go on, and gives the same value in the same steps. A
pause asked inside a specialization takes effect when the
specialization is over.

**At a pause** a host reads the open calls, the innermost first:
each with its function, its arguments and its names. It may
evaluate an expression in the scope of an open call. That
evaluation reads the names of the call, performs nothing, and
leaves the run its steps.

Held by, in `next/ext/standard/specialization-case.test.ts`: "a
trace is whole: each specialization begun is ended, each instance
begun is done, and the steps never go down"; "listening changes
nothing: the program prints the same, in the same steps, with the
same counts"; "what a branch or a claim learnt is told as lapsed,
each once, the two nested as brackets are"; "the end of an
instance's body tells the body as it was left, and the end of a
specialization the function made". In the kernel's tests: "an
observer that answers pause stops the run as a slice does;
advanced to its end, the run gives the same value in the same
steps"; "a pause asked inside a specialization takes effect when
the specialization is over"; "an expression evaluated in the scope
of a pause reads the names of the open call, performs nothing, and
leaves the run its steps"; "an evaluation made while another is
paused is its own: the paused one stays open, and advanced it ends
as a plain run does".

## 14. Fields, bounds and origins

<a id="def-carried-field"></a>
**Fields.** A value of bits, a structure or a function may
**carry** fields. A symbol carries none. Telling two values apart
compares what they are, and not what they carry.

- `register(name, rule)` gives the field's writer. A field has one
  owner: a second module that registers the name is refused.
- A value written carries the field. Reading a field that is not
  carried gives what was written in its place, evaluated only
  then.
- A rule is asked where a primitive function is applied to a value
  that carries the field. It is not asked for a call of a composed
  function, for a branch taken, or for an entry read. A structure
  built carries nothing of its entries.
- A rule is a composed function that holds no capability and no
  unknown, and nothing it holds calls itself. It runs under a
  budget of steps, and outrunning it refutes.

In a specialization, reading a field and writing one perform
nothing. So a field written on a value that is not known is known
(section 7).

**Capability bounds.** A bound says which capabilities a function
holds. It is asked of what evaluating the function ahead leaves,
with its parameters unknown, and it is an ordinary claim. The
functions that ask it are written in Allegretto over `specialize`,
in `next/ext/lib/bounds.alg`.

**Origins.** The kernel shows a host its own fields under the
kernel's names. The field for a value's origin gives nothing: no
origin is recorded.

Held by, in `next/kernel/fields.test.ts`: "registering a field
gives its writer; a value written carries the field, and the value
given is not changed (design 3.1)"; "a structure and a function
carry a field as bits do, and stay what they were (design 3.6)";
"a rule is asked where a primitive function is applied to a value
that carries its field (design 3.3)"; "no rule is asked for a call
of a composed function, for a branch taken, or for an entry read;
a structure built carries nothing of its entries (design 3.3)";
"telling two values apart compares what they are, not what they
carry (design 3.6)"; "a rule that holds a capability, a value not
yet known, or a function that calls itself is refused when it is
registered (design 3.4)"; "a field has one owner: the same module
registers nothing new and is given the same writer, and another
module is refused (design 1)"; "a host reads the kernel's own
fields under the kernel's names (design 3.7)". The bounds are held
by `next/ext/bounds.test.ts`.

## 15. Ruled and not built

What is ruled of the specializer and not built is listed in one
item of `docs/backlog.md`: B-230 (the specializer: what is ruled and not built).
