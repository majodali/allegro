// The trace page: draws a recording in a browser.
//
// Three panes. The text, with the part of the selected thing marked. The things the kernel told, one line
// each, in order. The values the selected entry names, each as its snapshot. A fourth pane, beneath the
// list, is the specialization view (chunk T7): the instances each specialization made, as a tree.
//
// Stepping has the two scales of the plan's section 1. Entry steps one trace entry at a time, the fine
// scale. Line, Over, Out and Mark are the coarse scale: by the line of the text, past what was opened from
// here, out of it, and to the next line a person marked. Each step says how many entries it passed.
//
// The page is one file: build.ts bundles this with model.ts and puts the recording beside it as data.
// What is shown and what comes next is decided in model.ts; this file only draws.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import type { Pause, Standing } from "../live.js";
import type { AgainAsked, AgainGave, StepAsked, EvaluateAsked, EvaluateGave, StepGave } from "../live-protocol.js";
import { refusal, type Named, type Recording, type Span } from "../recording.js";
import { ahead, between, bodyOf, factsAt, firstDifference, frames, indent, isOwn, isProgram, kept, marked, shownAt, topBindings, onLines, position, runTo, shown, sourceName, specializations, openAt, tellsLapsed, stopsOf, step, stepLine, stepOut, stepOver, summary, where, type Instance, type Specialization, type StepKind, type View } from "./model.js";

/** The height of one line of the list of things, as style.css sets it. */
const ROW = 24;

type Child = Node | string | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const c of children) if (c !== undefined && c !== false) e.append(c);
  return e;
}

function start(): void {
  const root = document.getElementById("page") as HTMLElement;
  let r: Recording;
  try {
    const data: unknown = JSON.parse(document.getElementById("recording")?.textContent ?? "null");
    const why = refusal(data);
    if (why !== undefined) throw new Error(why);
    r = data as Recording;
  } catch (e) {
    root.append(el("p", { class: "refused" }, `This page holds no recording it can show: ${(e as Error).message}.`));
    return;
  }

  // A live session (chunk T4): the page came from a local server that holds a run under way, and asks it
  // for the steps that go beyond what is recorded so far. `live` is undefined on the page of a recording.
  const liveAt = document.getElementById("live");
  let live: { standing: Standing; pause?: Pause } | undefined = liveAt === null ? undefined : (JSON.parse(liveAt.textContent ?? "{}") as { standing: Standing; pause?: Pause });
  /** True where the server runs the text again when asked (chunk T5). */
  const canAgain = liveAt !== null && (JSON.parse(liveAt.textContent ?? "{}") as { again?: boolean }).again === true;
  /** True while the server is advancing the run, and whether a person asked it to stop at the next look. */
  let running = false;
  let pauseAsked = false;

  // The program's view is on when a page opens, where it shows anything (ruled 2026-12-10).
  let view: View = live !== undefined ? { own: true, program: true } : { own: r.things.some((t) => isOwn(r, t)), program: r.things.some((t) => isProgram(r, t)) };
  let list = shown(r, view);
  /** The entries shown, for asking of one whether it is. */
  let listed = new Set(list);
  let selected: number | undefined = list[0];
  let source = r.program;
  /** The lines a person marked, each as `lineOf` says a line: a run stops at the next entry on one. */
  const marks = new Set<string>();
  /** The last step taken: where from and where to. */
  let moved: { from: number; to: number } | undefined;

  // ---- The top: what was run, how it ended, and the steps ---------------------------------------------
  const counts = summary(r);
  const title = el("h1", {}, live === undefined ? "Trace of " : "Live session of ", el("code", {}, r.sources[r.program].name));
  const facts = el("p", { class: "facts" });
  /** Says the counts at the top, and what was printed: again whenever a live session's recording grows. */
  const drawFacts = (): void => {
    const [c, ended] = [summary(r), r.ended];
    const standing =
      live === undefined ? ""
      : live.standing === "ended" ? "the run has ended · "
      : live.standing === "ready" ? "nothing is run yet: take a step, or Run · "
      : running ? "running… · "
      : "paused · ";
    facts.textContent =
      standing +
      `${c.things.toLocaleString()} trace ${c.things === 1 ? "entry" : "entries"}, ${c.own.toLocaleString()} about the program's own text` +
      (c.told > c.things ? ` (the kernel told ${c.told.toLocaleString()}; the rest were not kept)` : "") +
      ` · ${ended.steps.toLocaleString()} steps with the loading` +
      (ended.refuted === undefined ? "" : ` · refuted: ${ended.refuted}`) +
      (ended.findings.length === 0 ? "" : ` · not loaded: ${ended.findings.join("; ")}`);
    printedPre.textContent = ended.printed.length === 0 ? "(nothing)" : ended.printed.join("\n");
  };
  /** The steps: each a name, what it does, its two keys, and where it goes from the selected entry. */
  const steps: readonly { name: string; does: string; back: string; on: string; to: (by: 1 | -1) => number | undefined }[] = [
    { name: "Entry", does: "one trace entry", back: "Left, or K", on: "Right, or J", to: (by) => step(list, selected, by) },
    { name: "Line", does: "to an entry on another line of the text", back: "Shift+L", on: "L", to: (by) => stepLine(r, list, selected, by) },
    { name: "Over", does: "to an entry no deeper than this one, past the calls and specializations opened from here; from a call, to its result", back: "Shift+O", on: "O", to: (by) => stepOver(r, list, selected, by) },
    { name: "Out", does: "to an entry less deep than this one", back: "Shift+U", on: "U", to: (by) => stepOut(r, list, selected, by) },
    { name: "Mark", does: "to an entry on a marked line; click a line's number in the text to mark it", back: "Shift+M", on: "M", to: (by) => runTo(r, list, selected, marks, by) },
  ];
  const stepButtons = steps.map((s) => {
    const back = el("button", { type: "button", title: `Back ${s.does} (${s.back})`, "aria-label": `${s.name}, back` }, "◀");
    const on = el("button", { type: "button", title: `On ${s.does} (${s.on})`, "aria-label": `${s.name}, on` }, "▶");
    back.addEventListener("click", () => go(s.to(-1)));
    on.addEventListener("click", () => forward(steps.indexOf(s)));
    return { back, on, group: el("span", { class: "group" }, back, el("span", { class: "name" }, s.name), on) };
  });
  const standing = el("span", { class: "standing" });
  const passed = el("span", { class: "passed" });
  // A live session has two more: Run, to the next marked line or the end, and Pause, which stops a run at its next look.
  const runButton = el("button", { type: "button", title: "Run to the next entry on a marked line, or to the end (R)" }, "Run ▶");
  const pauseButton = el("button", { type: "button", title: "Stop the run where it next looks up" }, "Pause");
  runButton.addEventListener("click", () => void advance("run"));
  pauseButton.addEventListener("click", () => (pauseAsked = true));
  const bar = el("div", { class: "bar" }, ...stepButtons.map((b) => b.group), live !== undefined && el("span", { class: "group" }, runButton, pauseButton), standing, passed);

  // ---- What is shown ------------------------------------------------------------------------------------
  const ownBox = el("input", { type: "checkbox", id: "own" });
  ownBox.checked = view.own;
  const programBox = el("input", { type: "checkbox", id: "program" });
  programBox.checked = view.program === true;
  // A live session's recording begins empty, so its page has a box for every kind the kernel tells.
  const kinds = live === undefined ? Object.keys(counts.byKind) : ["call", "result", "bound", "branch", "claim", "effect", "refutation", "specializing"];
  const kindBoxes = kinds.map((kind) => {
    const box = el("input", { type: "checkbox", id: `kind-${kind}` });
    box.checked = true;
    return { kind, box, label: el("label", { for: `kind-${kind}`, title: live === undefined ? `${(counts.byKind[kind] ?? 0).toLocaleString()} in all` : "" }, box, " ", el("span", { class: `kind ${kind}` }, kind)) };
  });
  const doneBox = el("input", { type: "checkbox", id: "done" });
  // The specialization view is off when a page opens (ruled 2026-12-10); the label says how many there are.
  const specBox = el("input", { type: "checkbox", id: "spec" });
  const specCount = specializations(r).length;
  const specSaid = el("span", {}, ` the specialization view (${specCount.toLocaleString()})`);
  const anyAhead = r.things.some((t) => t.ahead);
  const find = el("input", { type: "search", id: "find", placeholder: "find: a function's name", "aria-label": "Show only the trace entries whose words hold this" });
  const marksSaid = el("span", { class: "marks" });
  const unmark = el("button", { type: "button", title: "Unmark every line" }, "Unmark all");
  const filters = el(
    "div",
    { class: "bar filters" },
    el("label", { for: "program", title: "Only what the program's author wrote and would name: calls of the program's functions and their results, its branches and bindings, effects, and claims that are not decided. The language's own work is hidden." }, programBox, " the program's view"),
    el("label", { for: "own" }, ownBox, " only the program's own text"),
    (specCount > 0 || live !== undefined) && el("label", { for: "spec", title: "The instances each specialization made, as a tree, in a pane beneath the list" }, specBox, specSaid),
    ...kindBoxes.map((k) => k.label),
    anyAhead && el("label", { for: "done", title: "Hide what was evaluated ahead of what is done: nothing was performed there" }, doneBox, " hide what was evaluated ahead"),
    find,
    marksSaid,
    unmark,
  );

  // ---- The three panes ----------------------------------------------------------------------------------
  const sourcePick = el("select", { "aria-label": "The text shown" });
  r.sources.forEach((s, i) => sourcePick.append(el("option", { value: String(i) }, `${sourceName(s.name)}${i === r.program ? " (the program)" : ""}`)));
  const sourceBody = el("div", { class: "text", tabindex: "0" });
  const editButton = el("button", { type: "button", title: "Edit the program's text, run it again, and see where the two runs first differ" }, "Edit and run again");
  const sourcePane = el("section", { class: "pane source" }, el("header", {}, el("h2", {}, "Text"), canAgain && editButton, sourcePick), sourceBody);

  const rows = el("div", { class: "rows" });
  const scroller = el("div", { class: "things", tabindex: "0" }, rows);
  const thingsPane = el("section", { class: "pane", "aria-label": "The trace" }, scroller);

  const specBody = el("div", { class: "spec", tabindex: "0" });
  const specPane = el("section", { class: "pane", "aria-label": "The specialization view" }, specBody);
  specPane.hidden = true;
  const middle = el("div", { class: "middle" }, thingsPane, specPane);

  const valuesBody = el("div", { class: "values" });
  const valuesPane = el("section", { class: "pane", "aria-label": "Selected" }, valuesBody);

  const printedPre = el("pre", {});
  const printed = el("section", { class: "printed" }, el("h2", {}, "Printed"), printedPre);
  drawFacts();
  root.append(el("header", { class: "top" }, title, facts, bar, filters), el("main", {}, sourcePane, middle, valuesPane), printed);

  // ---- Evaluate again (chunk T5): the text edited, run again, and the two runs side by side ---------------
  const againText = el("textarea", { class: "edited", spellcheck: "false", "aria-label": "The program's text, to edit" });
  const againRun = el("button", { type: "button", title: "Run the text as edited, to its end, and set the run beside a run of the text as it was" }, "Run again");
  const againClose = el("button", { type: "button" }, "Close");
  const againSaid = el("p", { class: "note" }, "Edit the text and run it again. Each text is run to its end, apart from the session; the session stays where it is.");
  const againRuns = el("div", { class: "runs" });
  const againPane = el("section", { class: "again", "aria-label": "Evaluate again" }, el("header", {}, el("h2", {}, "Evaluate again"), againRun, againClose), againText, againSaid, againRuns);
  againPane.hidden = true;
  root.append(againPane);
  /** How many entries are shown before the first that differs, and from it on. */
  const [AGAIN_BEFORE, AGAIN_AFTER] = [12, 200];
  /** One run of the two: its entries around the first that differs, and what it printed. */
  const againColumn = (name: string, of: Recording, same: number, first: number | undefined, endsFirst: boolean): HTMLElement => {
    const all = shown(of, view);
    const from = Math.max(0, same - AGAIN_BEFORE);
    const part = all.slice(from, same + AGAIN_AFTER);
    const ended = of.ended;
    return el(
      "div",
      { class: "run" },
      el("h3", {}, name),
      el("p", { class: "note" }, `${all.length.toLocaleString()} entries shown · ${ended.steps.toLocaleString()} steps with the loading` + (ended.refuted === undefined ? "" : ` · refuted: ${ended.refuted}`) + (ended.findings.length === 0 ? "" : ` · not loaded: ${ended.findings.join("; ")}`)),
      from > 0 && el("p", { class: "note" }, `${from.toLocaleString()} entries before these are the same in both.`),
      el(
        "div",
        { class: "entries" },
        ...part.map((i) => el("div", { class: `entry${i === first ? " differs" : ""}` }, el("span", { class: "place" }, where(of, shownAt(of, i).at)), el("span", { class: `kind ${of.things[i].kind}` }, of.things[i].kind), el("span", { class: "said" }, of.things[i].text))),
        endsFirst && el("div", { class: "entry differs" }, el("span", { class: "said" }, "nothing more is shown of this run")),
      ),
      all.length > same + AGAIN_AFTER && el("p", { class: "note" }, `${(all.length - same - AGAIN_AFTER).toLocaleString()} more entries are not listed.`),
      el("h3", {}, "Printed"),
      el("pre", {}, ended.printed.length === 0 ? "(nothing)" : ended.printed.join("\n")),
    );
  };
  const drawAgain = (gave: AgainGave): void => {
    // The view may have changed since the server compared: the page compares again under what it shows now.
    const d = firstDifference(gave.before, gave.after, view);
    const printedSame = JSON.stringify(gave.before.ended.printed) === JSON.stringify(gave.after.ended.printed);
    againSaid.textContent =
      d === undefined ? `The two runs tell the same ${shown(gave.after, view).length.toLocaleString()} entries under what the page shows` + (printedSame ? ", and print the same." : ", and print differently.")
      : `The runs first differ after ${d.same.toLocaleString()} ${d.same === 1 ? "entry that is" : "entries that are"} the same in both` + (printedSame ? "; they print the same." : ".");
    const same = d === undefined ? shown(gave.after, view).length : d.same;
    againRuns.replaceChildren(againColumn("As it was", gave.before, same, d?.before, d !== undefined && d.before === undefined), againColumn("As edited", gave.after, same, d?.after, d !== undefined && d.after === undefined));
    for (const mark of againRuns.querySelectorAll(".differs")) mark.scrollIntoView({ block: "center" });
  };
  editButton.addEventListener("click", () => {
    if (againPane.hidden && againText.value === "") againText.value = r.sources[r.program].text ?? "";
    againPane.hidden = !againPane.hidden;
    if (!againPane.hidden) againText.focus();
  });
  againClose.addEventListener("click", () => (againPane.hidden = true));
  againRun.addEventListener("click", () => {
    const asked: AgainAsked = { text: againText.value, view };
    againRun.disabled = true;
    againSaid.textContent = "running…";
    void fetch("/again", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(asked) })
      .then(async (answer) => {
        if (!answer.ok) throw new Error(await answer.text());
        drawAgain((await answer.json()) as AgainGave);
      })
      .catch((e: unknown) => {
        againSaid.textContent = `The server did not answer (${(e as Error).message}).`;
      })
      .finally(() => (againRun.disabled = false));
  });

  // ---- Drawing ------------------------------------------------------------------------------------------
  const drawSource = (): void => {
    sourcePick.value = String(source);
    const text = r.sources[source].text;
    sourceBody.replaceChildren();
    if (text === null) {
      sourceBody.append(el("p", { class: "none" }, "The text of this source was not at hand when the run was recorded."));
      return;
    }
    const at = selected === undefined ? undefined : shownAt(r, selected).at;
    const here = at !== undefined && at[0] === source ? at : undefined;
    const told = onLines(r, source, list);
    let first: HTMLElement | undefined;
    marked(text, here).forEach((line, i) => {
      const count = told.get(i + 1);
      const code = el("code", {}, line.before, line.inside !== "" && el("mark", {}, line.inside), line.after);
      const isMarked = marks.has(`${source}:${i + 1}`);
      const number = el("button", { type: "button", class: "number", title: isMarked ? "Unmark this line" : "Mark this line: Mark runs to the next entry on a marked line", "aria-pressed": String(isMarked) }, String(i + 1));
      number.addEventListener("click", () => {
        const key = `${source}:${i + 1}`;
        if (!marks.delete(key)) marks.add(key);
        drawSource();
        drawStanding();
      });
      const row = el("div", { class: `line${line.inside !== "" ? " on" : ""}${isMarked ? " marked" : ""}` }, number, el("span", { class: "count", title: count === undefined ? "" : `${count} of the trace entries shown start on this line` }, count === undefined ? "" : String(count)), code);
      if (line.inside !== "" && first === undefined) first = row;
      sourceBody.append(row);
    });
    first?.scrollIntoView({ block: "nearest" });
  };

  const drawRows = (): void => {
    rows.style.height = `${list.length * ROW}px`;
    const from = Math.max(0, Math.floor(scroller.scrollTop / ROW) - 10);
    const to = Math.min(list.length, Math.ceil((scroller.scrollTop + scroller.clientHeight) / ROW) + 10);
    rows.replaceChildren();
    for (let p = from; p < to; p++) {
      const i = list[p];
      const t = r.things[i];
      const row = el(
        "div",
        { class: `row${i === selected ? " selected" : ""}${t.ahead ? " ahead" : ""}`, style: `top:${p * ROW}px`, "data-thing": String(i), title: t.text },
        el("span", { class: "index" }, String(i + 1)),
        el("span", { class: `kind ${t.kind}` }, t.kind),
        el("span", { class: `place${t.at === undefined ? " borrowed" : ""}`, title: t.at === undefined && shownAt(r, i).at !== undefined ? "This entry carries no place: this is the place of the call it was told within" : "" }, where(r, shownAt(r, i).at)),
        el("span", { class: "said", style: `padding-left:${Math.min(indent(r, (e) => listed.has(e), i), 30) * 14}px` }, t.text),
      );
      rows.append(row);
    }
  };

  const placeLink = (at: Span | undefined): Node | undefined => {
    if (at === undefined) return undefined;
    const b = el("button", { type: "button", class: "placed", title: `Show where this was written: ${r.sources[at[0]].name || "(no name)"}` }, where(r, at));
    b.addEventListener("click", () => {
      source = at[0];
      drawSource();
      showSpan(at);
    });
    return b;
  };
  /** Marks a span in the text shown, in place of the selected thing's. */
  const showSpan = (at: Span): void => {
    const text = r.sources[at[0]].text;
    if (text === null) return;
    const lines = [...sourceBody.querySelectorAll<HTMLElement>(".line")];
    marked(text, at).forEach((line, i) => {
      const code = lines[i]?.querySelector("code");
      if (code === null || code === undefined) return;
      code.replaceChildren(line.before, ...(line.inside === "" ? [] : [el("mark", { class: "value" }, line.inside)]), line.after);
    });
    sourceBody.querySelector("mark")?.scrollIntoView({ block: "nearest" });
  };

  /** A value, closed: its role, itself in a few words, and its kind. Opened, what its snapshot holds. */
  const valueNode = ([role, at]: Named, trail: readonly number[]): HTMLElement => {
    const s = r.values[at];
    const has = s.entries !== undefined || s.parts !== undefined || s.fields !== undefined || s.outcome !== undefined || s.origin !== undefined || s.at !== undefined || s.cut === true;
    const head = [el("span", { class: "role" }, role), " ", el("span", { class: "short" }, s.short), " ", el("span", { class: "of" }, s.kind)];
    if (!has) return el("div", { class: "value leaf" }, ...head);
    const d = el("details", { class: "value" }, el("summary", {}, ...head));
    d.addEventListener(
      "toggle",
      () => {
        if (!d.open || d.childElementCount > 1) return;
        const again = trail.includes(at);
        const group = (label: string, named: readonly Named[] | undefined): Node | undefined => (named === undefined || named.length === 0 ? undefined : el("div", { class: "group" }, el("h3", {}, label), ...named.map((n) => valueNode(n, [...trail, at]))));
        d.append(
          el(
            "div",
            { class: "inside" },
            s.at !== undefined && el("p", { class: "note" }, "written at ", placeLink(s.at)),
            s.outcome !== undefined && el("p", { class: "note" }, `the kernel's record of a claim on it: ${s.outcome}`),
            again ? el("p", { class: "note" }, "This value is already open above.") : undefined,
            !again && group("Metadata fields", s.fields),
            !again && group("Entries", s.entries),
            !again && group(s.kind === "expression" ? "Function and arguments" : "Parameters and body", s.parts),
            !again && s.origin !== undefined && group("Came from", [["the expression", s.origin]]),
            s.cut === true && el("p", { class: "note" }, "The recorder stopped here: the kernel held more of this value than the recording does."),
          ),
        );
      },
      { once: false },
    );
    return d;
  };

  /** A link that selects another trace entry. */
  const entryLink = (to: number, words: string): HTMLElement => {
    const b = el("button", { type: "button", class: "placed entry", title: `Go to trace entry ${(to + 1).toLocaleString()}` }, words);
    b.addEventListener("click", () => {
      if (position(list, to) >= list.length || list[position(list, to)] !== to) {
        // The entry is hidden: every filter is lifted, so that it can be shown.
        ownBox.checked = false;
        programBox.checked = false;
        doneBox.checked = false;
        find.value = "";
        for (const k of kindBoxes) k.box.checked = true;
        view = { own: false };
        list = shown(r, view);
        listed = new Set(list);
      }
      go(to);
    });
    return b;
  };
  /** A binding as the calls-open list says it: its name, its value, and whether it was evaluated after the entry. */
  const bindingNode = (at: number, entry: number): HTMLElement => {
    const b = r.things[at];
    const value = b.values.find(([role]) => role === "value");
    const node = value === undefined ? el("div", { class: "value leaf" }, b.text) : valueNode([String(b.detail?.name ?? "?"), value[1]], []);
    return el("div", { class: `binding${at > entry ? " later" : ""}` }, node, at > entry && el("span", { class: "note" }, " evaluated later, at "), at > entry && entryLink(at, `entry ${(at + 1).toLocaleString()}`));
  };
  /** The calls open at an entry, innermost first: each with what it was handed, what it gave, and its bindings. */
  const callsOpen = (entry: number): Node[] => {
    const every = frames(r, entry);
    // Under "only the program's own text" the calls of the modules are left out of the list, and counted.
    const open = view.program === true ? every.filter((f) => f.call === entry || isProgram(r, r.things[f.call])) : view.own ? every.filter((f) => f.call === entry || isOwn(r, r.things[f.call])) : every;
    const between = every.length - open.length;
    const top = topBindings(r);
    return [
      top.length > 0 && every.length === 0 && el("h3", {}, "Bindings of the program's top"),
      ...(every.length === 0 ? top.map((b) => bindingNode(b, entry)) : []),
      every.length > 0 && el("h3", {}, `Calls open (${every.length}), innermost first`),
      between > 0 && el("p", { class: "note" }, `${between} of them are left out: calls of the modules, hidden by the view chosen above.`),
      ...open.map((f) => {
        const call = r.things[f.call];
        const fn = call.values.find(([role]) => role === "function");
        const result = call.gave === undefined ? undefined : r.things[call.gave];
        const gave = result?.values.find(([role]) => role === "value");
        const atEnd = new Map((result?.values ?? []).filter(([role]) => role.endsWith(", at the end")).map(([role, v]) => [role.replace(", at the end", ""), v] as const));
        return el(
          "div",
          { class: `frame${f.call === entry ? " here" : ""}` },
          el("p", { class: "head" }, entryLink(f.call, fn === undefined ? call.text : r.values[fn[1]].short), " ", el("span", { class: "of" }, where(r, call.at))),
          // An argument is handed as it stands, and one not evaluated yet is an expression. Where it was
          // evaluated by the call's end, that value is shown: it is the value the parameter has.
          ...call.values.filter(([role]) => role.startsWith("argument ")).map(([role, v]) => valueNode([role, atEnd.get(role) ?? v], [])),
          gave !== undefined && call.gave !== undefined && el("div", { class: `binding${call.gave > entry ? " later" : ""}` }, valueNode(["gave", gave[1]], []), call.gave > entry && el("span", { class: "note" }, " later, at "), call.gave > entry && entryLink(call.gave, `entry ${(call.gave + 1).toLocaleString()}`)),
          ...f.bindings.map((b) => bindingNode(b, entry)),
        );
      }),
      top.length > 0 && every.length > 0 && el("h3", {}, "Bindings of the program's top"),
      ...(every.length > 0 ? top.map((b) => bindingNode(b, entry)) : []),
    ].filter((n): n is HTMLElement => n !== false);
  };

  const drawValues = (): void => {
    valuesBody.replaceChildren();
    if (selected === undefined) {
      valuesBody.append(el("p", { class: "none" }, "Nothing is selected."));
      return;
    }
    const t = r.things[selected];
    const detail = Object.entries(t.detail ?? {});
    valuesBody.append(
      el("p", { class: "said" }, el("span", { class: `kind ${t.kind}` }, t.kind), " ", t.text),
      el(
        "dl",
        {},
        el("dt", {}, "Trace entry"),
        el("dd", {}, `${(selected + 1).toLocaleString()} of ${r.things.length.toLocaleString()}`),
        el("dt", {}, "Written at"),
        el("dd", {}, placeLink(t.at) ?? (shownAt(r, selected).at === undefined ? "no place" : el("span", {}, "no place of its own; told within the call at ", placeLink(shownAt(r, selected).at)))),
        el("dt", {}, "Evaluated ahead"),
        el("dd", {}, t.ahead ? "yes: nothing was performed" : "no"),
        el("dt", {}, "Steps spent"),
        el("dd", {}, t.steps.toLocaleString()),
        t.depth > 0 && el("dt", {}, "Depth"),
        t.depth > 0 && el("dd", {}, `${t.depth}: the calls, specializations and instance bodies open`),
        t.gave !== undefined && el("dt", {}, "Its result"),
        t.gave !== undefined && el("dd", {}, entryLink(t.gave, r.things[t.gave].text)),
        t.kind === "call" && t.gave === undefined && el("dt", {}, "Its result"),
        t.kind === "call" && t.gave === undefined && el("dd", {}, live !== undefined && live.standing !== "ended" ? "none yet: the run is under way" : "none told: the call was refuted or cut off on the way"),
        t.ends !== undefined && el("dt", {}, "Its call"),
        t.ends !== undefined && el("dd", {}, entryLink(t.ends, r.things[t.ends].text)),
        ...detail.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, String(v))]),
      ),
      el("h3", {}, "Values it names"),
      ...t.values.map((n) => {
        const node = valueNode(n, []);
        if (node instanceof HTMLDetailsElement && n[0] === "part") node.open = false;
        return node;
      }),
      ...pausedAt(selected),
      ...factsOpen(selected),
      ...bodyOpen(selected),
      ...callsOpen(selected),
    );
  };

  /** The specializations the tree holds: under the program's view, those of the program's own functions. */
  const specsShown = (): readonly Specialization[] => specializations(r, view.program === true);
  /** One line of the tree: a button that selects an entry, set in by its depth. */
  const specLine = (depth: number, key: string, to: number, ...children: Child[]): HTMLElement => {
    const b = el("button", { type: "button", class: "node", "data-node": key, style: `padding-left:${8 + Math.min(depth, 30) * 16}px`, title: `Go to trace entry ${(to + 1).toLocaleString()}` }, ...children);
    b.addEventListener("click", () => go(to));
    return b;
  };
  /** The calls sent from a body to an instance not made for them, as one link for each instance and way. */
  const sentLinks = (sent: Instance["sent"]): Node[] => {
    const groups = new Map<string, typeof sent>();
    for (const s of sent) groups.set(`${s.to} ${s.how}`, [...(groups.get(`${s.to} ${s.how}`) ?? []), s]);
    const all = [...groups.values()];
    // A body that sends to many instances shows the first six, and counts the rest.
    const rest = all.length > 6 ? el("span", { class: "of", title: `${all.length - 6} more instances were sent calls from this body` }, ` +${all.length - 6} more`) : undefined;
    return [...all.slice(0, 6).map((g): Node => {
      const link = el("span", { class: `sent${g[0].how === "open" ? " open" : ""}`, role: "button", tabindex: "0", title: `${g.length} call${g.length === 1 ? "" : "s"} sent to instance ${g[0].to}, ${g[0].how === "open" ? "whose body was open: the function calls itself" : "made before"}. Click for the next of them.` }, `→ ${g[0].to}${g[0].how === "open" ? " (open)" : ""}${g.length > 1 ? ` ×${g.length}` : ""}`);
      link.addEventListener("click", (e) => {
        e.stopPropagation();
        go((g.find((s) => selected === undefined || s.entry > selected) ?? g[0]).entry);
      });
      return link;
    }), ...(rest === undefined ? [] : [rest])];
  };
  const drawSpec = (): void => {
    specBody.replaceChildren();
    if (specPane.hidden) return;
    const specs = specsShown();
    /** The place of a specialization in the whole list, which `openAt` speaks of. */
    const specPlace = new Map<Specialization, number>(specializations(r).map((s, i) => [s, i]));
    if (specs.length === 0) {
      specBody.append(el("p", { class: "none" }, view.program === true ? "No function written in the program was specialized. Untick the program's view to see the specializations of the language's functions." : "The run specialized nothing."));
      return;
    }
    for (const s of specs) {
      const at = specPlace.get(s) ?? 0;
      specBody.append(
        specLine(0, `${at}`, s.begun, el("span", { class: "kind specializing" }, "specialization"), " ", el("b", {}, s.of), el("span", { class: "of" }, ` ${s.outcome ?? "not ended"} · ${s.instances.length.toLocaleString()} instance${s.instances.length === 1 ? "" : "s"}${s.spent === undefined ? "" : ` · ${s.spent.toLocaleString()} steps`}`), ...sentLinks(s.sent)),
      );
      const draw = (place: number, depth: number): void => {
        const n = s.instances[place];
        specBody.append(
          specLine(depth, `${at}:${place}`, n.entry, el("span", { class: "number" }, String(n.number)), " ", el("b", {}, n.of), el("span", { class: "of" }, ` ${n.knows === 0 ? "knowing nothing" : `knowing ${n.knows} fact${n.knows === 1 ? "" : "s"}`}${n.beside === undefined ? "" : `, beside ${n.beside}`}${n.done === undefined ? " · not done" : ""}${n.again.length === 0 ? "" : " · evaluated again"}`), ...sentLinks(n.sent)),
        );
        for (const c of n.children) draw(c, depth + 1);
      };
      for (const c of s.top) draw(c, 1);
    }
    markSpec();
  };
  /** Marks the line of the body open at the selected entry. */
  const markSpec = (): void => {
    if (specPane.hidden) return;
    const open = selected === undefined ? undefined : openAt(r, selected);
    const key = open === undefined ? undefined : open.instance === undefined ? `${open.specialization}` : `${open.specialization}:${open.instance}`;
    for (const b of specBody.querySelectorAll<HTMLElement>(".node.open")) b.classList.remove("open");
    if (key === undefined) return;
    const b = specBody.querySelector<HTMLElement>(`[data-node="${key}"]`);
    b?.classList.add("open");
    b?.scrollIntoView({ block: "nearest" });
  };
  /**
   * Where a live session is paused: the calls open where the kernel stopped, each with every name it can
   * read. It is shown at the entry the step stopped at and after it: the kernel stops at the first point
   * it can, which may be some entries later.
   */
  /** What was asked for at the pause, by the number of the open call: the text, and what it gave. Forgotten when the run goes on. */
  let askedAt = new Map<number, { text: string; gave?: EvaluateGave; failed?: string }>();
  /** Asks the server for an expression's value in the scope of an open call, and shows it under the call. */
  const ask = async (within: number, text: string): Promise<void> => {
    if (live === undefined || live.standing !== "paused" || running) return;
    const asked: EvaluateAsked = { text, within };
    try {
      const answer = await fetch("/evaluate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(asked) });
      if (!answer.ok) throw new Error(await answer.text());
      const gave = (await answer.json()) as EvaluateGave;
      r = { ...r, values: r.values.slice(0, gave.valuesFrom).concat(gave.values) };
      askedAt.set(within, { text, gave });
    } catch (e) {
      askedAt.set(within, { text, failed: (e as Error).message });
    }
    select(selected);
  };
  /** The box an expression is written in for one open call, and what the last one asked there gave. */
  const askBox = (within: number): Node[] => {
    const was = askedAt.get(within);
    const box = el("input", { type: "text", class: "ask", placeholder: "an expression, read in this call", value: was?.text ?? "", spellcheck: "false", "aria-label": "An expression to evaluate in this call" });
    const form = el("form", { class: "ask" }, box, el("button", { type: "submit", title: "Evaluate it here. Nothing is performed, and the run is left as it stands." }, "Evaluate"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      void ask(within, box.value);
    });
    const gave = was?.gave;
    return [
      form,
      gave?.value !== undefined && valueNode(["=", gave.value], []),
      gave?.refuted !== undefined && el("p", { class: "note" }, `refuted: ${gave.refuted}`),
      ...(gave?.findings ?? []).map((f) => el("p", { class: "note" }, f)),
      was?.failed !== undefined && el("p", { class: "note" }, `The server did not answer (${was.failed}).`),
    ].filter((n): n is HTMLElement => n !== undefined && n !== false);
  };
  const pausedAt = (entry: number): Node[] => {
    const p = live?.pause;
    if (live === undefined || live.standing !== "paused" || p === undefined || (p.entry !== undefined && entry < p.entry)) return [];
    const calls = view.program === true ? p.calls.filter((c) => c.own) : p.calls;
    const lines: (Node | undefined | false)[] = [
      el("h3", {}, "Where the run is paused"),
      el("p", { class: "note" }, p.part === undefined ? "" : "about to go on with ", p.part !== undefined && el("code", {}, p.part), p.at !== undefined && " at ", p.at !== undefined && placeLink(p.at), p.toldSince > 0 && ` · the kernel told ${p.toldSince.toLocaleString()} more ${p.toldSince === 1 ? "entry" : "entries"} before it stopped`),
      calls.length === 0 && el("p", { class: "note" }, p.calls.length === 0 ? "No call is open." : "No call of the program's own functions is open; untick the program's view for the language's."),
      calls.length < p.calls.length && calls.length > 0 && el("p", { class: "note" }, `${p.calls.length - calls.length} calls of the modules are left out by the program's view.`),
      ...calls.map((c) =>
        el(
          "div",
          { class: "frame" },
          el("p", { class: "said" }, el("b", {}, c.function), " ", el("code", {}, c.call), c.at !== undefined && " at ", c.at !== undefined && placeLink(c.at)),
          ...c.names.map((n) => valueNode(n, [])),
          c.names.length === 0 && el("p", { class: "note" }, "It can read no name."),
          ...askBox(p.calls.indexOf(c)),
        ),
      ),
    ];
    return lines.filter((n): n is Node => n !== undefined && n !== false);
  };
  /** Whether the body of the open instance is shown, as written and as left: kept as the selection moves. */
  let bodyShown = false;
  /** The body open at an entry, before and after: the function as written, and what the specializer left of it. */
  const bodyOpen = (entry: number): Node[] => {
    const open = openAt(r, entry);
    if (open === undefined) return [];
    const s = specializations(r)[open.specialization];
    const n = open.instance === undefined ? undefined : s.instances[open.instance];
    const { written, left } = bodyOf(r, s, n);
    if (written === undefined && left === undefined) return [];
    const d = el(
      "details",
      { class: "body" },
      el("summary", {}, n === undefined ? `The function specialized, ${s.of}: as written and as made` : `The body of instance ${n.number} of ${n.of}: as written and as left`),
      el("h3", {}, "As written", written !== undefined && " at ", written !== undefined && placeLink(written.at)),
      written === undefined ? el("p", { class: "note" }, "The text of this function was not at hand.") : el("pre", {}, written.text),
      el("h3", {}, n === undefined ? "As made" : "As left"),
      left === undefined ? el("p", { class: "note" }, n === undefined ? "No function was made, or this recording does not hold it." : "The body's end was not told, or this recording does not hold what it left.") : el("pre", {}, left),
    );
    d.open = bodyShown;
    d.addEventListener("toggle", () => (bodyShown = d.open));
    return [d];
  };
  /**
   * The facts in force in the body open at an entry: the newest fifty, each a link to where it was learnt.
   * Of a recording whose kernel did not tell when facts go out of force, the facts learnt so far.
   */
  const factsOpen = (entry: number): Node[] => {
    const facts = factsAt(r, entry);
    const open = openAt(r, entry);
    const body = open?.instance === undefined ? undefined : specializations(r)[open.specialization].instances[open.instance];
    const knows = body !== undefined && body.knows > 0 ? el("p", { class: "note" }, `The instance was made knowing ${body.knows} fact${body.knows === 1 ? "" : "s"} more: `, entryLink(body.entry, `instance ${body.number}`)) : undefined;
    if (facts.length === 0 && knows === undefined) return [];
    const few = facts.slice(-50);
    const told = tellsLapsed(r);
    const lines: (Node | undefined | false)[] = [
      el("h3", {}, `${told ? "Facts in force" : "Facts learnt"} in the open body (${facts.length.toLocaleString()})`),
      knows,
      (facts.length > few.length || !told) && el("p", { class: "note" }, `${facts.length > few.length ? `The newest ${few.length} are listed. ` : ""}${told ? "" : "A fact of a branch that has ended is still listed: this recording does not say when a fact goes out of force."}`),
      ...few.map((f) => el("div", { class: "value leaf" }, entryLink(f, r.things[f].text.replace(/^learnt \d+ facts?: /, "")))),
    ];
    return lines.filter((n): n is Node => n !== undefined && n !== false);
  };

  const drawStanding = (): void => {
    const at = selected === undefined ? -1 : position(list, selected);
    const hidden = selected !== undefined && list[at] !== selected;
    standing.textContent = list.length === 0 ? "nothing is shown" : hidden ? `entry ${((selected ?? 0) + 1).toLocaleString()}, which the view hides · ${list.length.toLocaleString()} shown` : `${(at + 1).toLocaleString()} of ${list.length.toLocaleString()} shown`;
    const more = live !== undefined && live.standing !== "ended";
    for (const b of stepButtons) {
      b.back.disabled = at <= 0 || running;
      b.on.disabled = running || (!more && (at < 0 || at >= list.length - 1));
    }
    runButton.disabled = running || !more;
    pauseButton.disabled = !running;
    marksSaid.textContent = marks.size === 0 ? "" : `${marks.size} marked line${marks.size === 1 ? "" : "s"}`;
    unmark.hidden = marks.size === 0;
    if (moved === undefined) passed.textContent = "";
    else {
      const b = between(r, moved.from, moved.to);
      passed.textContent = `${moved.to < moved.from ? "back " : ""}past ${b.entries.toLocaleString()} trace ${b.entries === 1 ? "entry" : "entries"}, ${b.steps.toLocaleString()} steps`;
      passed.title = "The steps the evaluation spent between the two entries";
    }
  };

  /** Takes a step to an entry, and says what the step passed. */
  const go = (to: number | undefined): void => {
    const from = selected;
    moved = from === undefined || to === undefined || from === to ? undefined : { from, to };
    select(to);
  };
  /** The kinds of step, in the order of the buttons. */
  const KINDS: readonly StepKind[] = ["entry", "line", "over", "out", "mark"];
  /**
   * A step forward. On a recording it is the step's own. In a live session the step lands in what is
   * recorded where an entry there stops it, and asks the server to advance the run where none does.
   */
  const forward = (which: number): void => {
    if (live === undefined || live.standing === "ended") return go(steps[which].to(1));
    const stops = stopsOf(r, KINDS[which], selected, marks);
    const hit = ahead(r, list, selected, stops);
    if (hit !== undefined) go(hit);
    else void advance(KINDS[which]);
  };
  /** Asks the server to advance the run by a step, and takes in what the recording gained. A long run is answered in parts, and goes on until it stops or Pause is asked. */
  const advance = async (kind: StepKind | "run"): Promise<void> => {
    if (live === undefined || running || live.standing === "ended") return;
    running = true;
    pauseAsked = false;
    askedAt = new Map();
    const from = selected;
    drawFacts();
    drawStanding();
    let landed: number | undefined;
    try {
      for (;;) {
        const asked: StepAsked = { kind, ...(from === undefined ? {} : { from }), view, marks: [...marks] };
        const answer = await fetch("/step", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(asked) });
        if (!answer.ok) throw new Error(await answer.text());
        const gave = (await answer.json()) as StepGave;
        const things = r.things.slice(0, gave.thingsFrom).concat(gave.things);
        for (const [at, thing] of gave.changed) things[at] = thing;
        // A new object, so that what model.ts remembers of a recording is worked out again.
        r = { ...r, things, values: r.values.slice(0, gave.valuesFrom).concat(gave.values), sources: r.sources.slice(0, gave.sourcesFrom).concat(gave.sources), ended: gave.ended };
        live = { standing: gave.standing, ...(gave.pause === undefined ? {} : { pause: gave.pause }) };
        landed = gave.at;
        drawFacts();
        if (gave.at !== undefined || gave.standing === "ended" || pauseAsked) break;
      }
    } catch (e) {
      live = { standing: "ended" };
      drawFacts();
      facts.textContent = `The server of this live session did not answer (${(e as Error).message}). The page shows what was recorded. · ${facts.textContent ?? ""}`;
    }
    running = false;
    if (live.standing !== "ended" || !(facts.textContent ?? "").startsWith("The server")) drawFacts();
    list = shown(r, view);
    listed = new Set(list);
    specSaid.textContent = ` the specialization view (${specializations(r).length.toLocaleString()})`;
    sourcePick.replaceChildren(...r.sources.map((s, i) => el("option", { value: String(i) }, `${sourceName(s.name)}${i === r.program ? " (the program)" : ""}`)));
    drawSpec();
    // Where the step stopped at an entry, that entry; where the run ended or was paused by hand, the last shown.
    // An entry a mark stopped at may be one the view hides: it is selected all the same, and the text shows its part.
    const to = landed !== undefined ? landed : list[list.length - 1];
    moved = from === undefined || to === undefined || from === to ? undefined : { from, to };
    select(to);
  };
  /** Shows the entries the boxes and the search leave, keeping the selection where it can. */
  const review = (): void => {
    view = { own: ownBox.checked, program: programBox.checked, hidden: kindBoxes.filter((k) => !k.box.checked).map((k) => k.kind), done: doneBox.checked, find: find.value };
    list = shown(r, view);
    listed = new Set(list);
    moved = undefined;
    scroller.scrollTop = 0;
    drawSpec();
    select(kept(list, selected));
  };

  /** Selects a thing: the list scrolls to it, the text shows its part, the values pane shows what it names. */
  const select = (thing: number | undefined, scroll = true): void => {
    selected = thing;
    if (thing !== undefined) {
      const at = shownAt(r, thing).at;
      if (at !== undefined) source = at[0];
      if (scroll) {
        // The list's height is set first: it may have just grown, and a scroll past the old height would not hold.
        rows.style.height = `${list.length * ROW}px`;
        const top = position(list, thing) * ROW;
        if (top < scroller.scrollTop) scroller.scrollTop = top;
        else if (top + ROW > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = top + ROW - scroller.clientHeight;
      }
    }
    drawRows();
    drawSource();
    drawValues();
    drawStanding();
    markSpec();
  };

  // ---- What a person does ---------------------------------------------------------------------------------
  for (const box of [ownBox, programBox, doneBox, ...kindBoxes.map((k) => k.box)]) box.addEventListener("change", review);
  find.addEventListener("input", review);
  specBox.addEventListener("change", () => {
    specPane.hidden = !specBox.checked;
    middle.classList.toggle("split", specBox.checked);
    drawSpec();
    drawRows();
  });
  unmark.addEventListener("click", () => {
    marks.clear();
    drawSource();
    drawStanding();
  });
  sourcePick.addEventListener("change", () => {
    source = Number(sourcePick.value);
    drawSource();
  });
  scroller.addEventListener("scroll", drawRows);
  rows.addEventListener("click", (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-thing]");
    if (row !== null) {
      moved = undefined;
      select(Number(row.dataset.thing), false);
    }
  });
  document.addEventListener("keydown", (e) => {
    const on = e.target as HTMLElement;
    if (on.tagName === "SELECT" || on.tagName === "TEXTAREA" || (on.tagName === "INPUT" && (on as HTMLInputElement).type !== "checkbox") || e.metaKey || e.ctrlKey || e.altKey) return;
    const coarse = ({ l: 1, o: 2, u: 3, m: 4 } as Record<string, number>)[e.key.toLowerCase()];
    const to =
      e.key === "ArrowLeft" || e.key === "k" ? steps[0].to(-1)
      : coarse !== undefined && e.shiftKey ? steps[coarse].to(-1)
      : e.key === "Home" ? list[0]
      : e.key === "End" ? list[list.length - 1]
      : undefined;
    // A step forward may leave what is recorded, in a live session: `forward` decides.
    const onward = e.key === "ArrowRight" || e.key === "j" ? 0 : coarse !== undefined && !e.shiftKey ? coarse : undefined;
    if (onward !== undefined) {
      e.preventDefault();
      return forward(onward);
    }
    if (e.key.toLowerCase() === "r" && live !== undefined) {
      e.preventDefault();
      return void advance("run");
    }
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });
  window.addEventListener("resize", drawRows);

  select(selected);
}

start();
