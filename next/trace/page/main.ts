// The trace page: draws a recording in a browser.
//
// Three panes. The text, with the part of the selected thing marked. The things the kernel told, one line
// each, in order. The values the selected entry names, each as its snapshot.
//
// Stepping has the two scales of the plan's section 1. Entry steps one trace entry at a time, the fine
// scale. Line, Over, Out and Mark are the coarse scale: by the line of the text, past what was opened from
// here, out of it, and to the next line a person marked. Each step says how many entries it passed.
//
// The page is one file: build.ts bundles this with model.ts and puts the recording beside it as data.
// What is shown and what comes next is decided in model.ts; this file only draws.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import { refusal, type Named, type Recording, type Span } from "../recording.js";
import { between, isOwn, kept, marked, onLines, position, runTo, shown, sourceName, step, stepLine, stepOut, stepOver, summary, where, type View } from "./model.js";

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

  let view: View = { own: r.things.some((t) => isOwn(r, t)) };
  let list = shown(r, view);
  let selected: number | undefined = list[0];
  let source = r.program;
  /** The lines a person marked, each as `lineOf` says a line: a run stops at the next entry on one. */
  const marks = new Set<string>();
  /** The last step taken: where from and where to. */
  let moved: { from: number; to: number } | undefined;

  // ---- The top: what was run, how it ended, and the steps ---------------------------------------------
  const counts = summary(r);
  const ended = r.ended;
  const title = el("h1", {}, "Trace of ", el("code", {}, r.sources[r.program].name));
  const facts = el(
    "p",
    { class: "facts" },
    `${counts.things.toLocaleString()} trace ${counts.things === 1 ? "entry" : "entries"}, ${counts.own.toLocaleString()} about the program's own text`,
    counts.told > counts.things ? ` (the kernel told ${counts.told.toLocaleString()}; the rest were not kept)` : "",
    ` · ${ended.steps.toLocaleString()} steps with the loading`,
    ended.refuted === undefined ? "" : ` · refuted: ${ended.refuted}`,
    ended.findings.length === 0 ? "" : ` · not loaded: ${ended.findings.join("; ")}`,
  );
  /** The steps: each a name, what it does, its two keys, and where it goes from the selected entry. */
  const steps: readonly { name: string; does: string; back: string; on: string; to: (by: 1 | -1) => number | undefined }[] = [
    { name: "Entry", does: "one trace entry", back: "Left, or K", on: "Right, or J", to: (by) => step(list, selected, by) },
    { name: "Line", does: "to an entry on another line of the text", back: "Shift+L", on: "L", to: (by) => stepLine(r, list, selected, by) },
    { name: "Over", does: "to an entry no deeper than this one, past the specializations and instance bodies opened from here", back: "Shift+O", on: "O", to: (by) => stepOver(r, list, selected, by) },
    { name: "Out", does: "to an entry less deep than this one", back: "Shift+U", on: "U", to: (by) => stepOut(r, list, selected, by) },
    { name: "Mark", does: "to an entry on a marked line; click a line's number in the text to mark it", back: "Shift+M", on: "M", to: (by) => runTo(r, list, selected, marks, by) },
  ];
  const stepButtons = steps.map((s) => {
    const back = el("button", { type: "button", title: `Back ${s.does} (${s.back})`, "aria-label": `${s.name}, back` }, "◀");
    const on = el("button", { type: "button", title: `On ${s.does} (${s.on})`, "aria-label": `${s.name}, on` }, "▶");
    back.addEventListener("click", () => go(s.to(-1)));
    on.addEventListener("click", () => go(s.to(1)));
    return { back, on, group: el("span", { class: "group" }, back, el("span", { class: "name" }, s.name), on) };
  });
  const standing = el("span", { class: "standing" });
  const passed = el("span", { class: "passed" });
  const bar = el("div", { class: "bar" }, ...stepButtons.map((b) => b.group), standing, passed);

  // ---- What is shown ------------------------------------------------------------------------------------
  const ownBox = el("input", { type: "checkbox", id: "own" });
  ownBox.checked = view.own;
  const kindBoxes = Object.entries(counts.byKind).map(([kind, n]) => {
    const box = el("input", { type: "checkbox", id: `kind-${kind}` });
    box.checked = true;
    return { kind, box, label: el("label", { for: `kind-${kind}`, title: `${n.toLocaleString()} in all` }, box, " ", el("span", { class: `kind ${kind}` }, kind)) };
  });
  const doneBox = el("input", { type: "checkbox", id: "done" });
  const anyAhead = r.things.some((t) => t.ahead);
  const find = el("input", { type: "search", id: "find", placeholder: "find: a function's name", "aria-label": "Show only the trace entries whose words hold this" });
  const marksSaid = el("span", { class: "marks" });
  const unmark = el("button", { type: "button", title: "Unmark every line" }, "Unmark all");
  const filters = el(
    "div",
    { class: "bar filters" },
    el("label", { for: "own" }, ownBox, " only the program's own text"),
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
  const sourcePane = el("section", { class: "pane source" }, el("header", {}, el("h2", {}, "Text"), sourcePick), sourceBody);

  const rows = el("div", { class: "rows" });
  const scroller = el("div", { class: "things", tabindex: "0" }, rows);
  const thingsPane = el("section", { class: "pane", "aria-label": "The trace" }, scroller);

  const valuesBody = el("div", { class: "values" });
  const valuesPane = el("section", { class: "pane", "aria-label": "Selected" }, valuesBody);

  const printed = el("section", { class: "printed" }, el("h2", {}, "Printed"), el("pre", {}, ended.printed.length === 0 ? "(nothing)" : ended.printed.join("\n")));
  root.append(el("header", { class: "top" }, title, facts, bar, filters), el("main", {}, sourcePane, thingsPane, valuesPane), printed);

  // ---- Drawing ------------------------------------------------------------------------------------------
  const drawSource = (): void => {
    sourcePick.value = String(source);
    const text = r.sources[source].text;
    sourceBody.replaceChildren();
    if (text === null) {
      sourceBody.append(el("p", { class: "none" }, "The text of this source was not at hand when the run was recorded."));
      return;
    }
    const at = selected === undefined ? undefined : r.things[selected].at;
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
        el("span", { class: "place" }, where(r, t.at)),
        el("span", { class: "said", style: `padding-left:${t.depth * 14}px` }, t.text),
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
        el("dd", {}, placeLink(t.at) ?? "no place"),
        el("dt", {}, "Evaluated ahead"),
        el("dd", {}, t.ahead ? "yes: nothing was performed" : "no"),
        t.steps !== undefined && el("dt", {}, "Steps spent"),
        t.steps !== undefined && el("dd", {}, t.steps.toLocaleString()),
        t.depth > 0 && el("dt", {}, "Open"),
        t.depth > 0 && el("dd", {}, `${t.depth} specialization${t.depth === 1 ? "" : "s"} and instance bodies`),
        ...detail.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, String(v))]),
      ),
      el("h3", {}, "Values it names"),
      ...t.values.map((n) => {
        const node = valueNode(n, []);
        if (node instanceof HTMLDetailsElement && n[0] === "part") node.open = false;
        return node;
      }),
    );
  };

  const drawStanding = (): void => {
    const at = selected === undefined ? -1 : position(list, selected);
    standing.textContent = list.length === 0 ? "nothing is shown" : `${(at + 1).toLocaleString()} of ${list.length.toLocaleString()} shown`;
    for (const b of stepButtons) {
      b.back.disabled = at <= 0;
      b.on.disabled = at < 0 || at >= list.length - 1;
    }
    marksSaid.textContent = marks.size === 0 ? "" : `${marks.size} marked line${marks.size === 1 ? "" : "s"}`;
    unmark.hidden = marks.size === 0;
    if (moved === undefined) passed.textContent = "";
    else {
      const b = between(r, moved.from, moved.to);
      const spent = b.steps === undefined ? "" : `, ${b.exact ? "" : "about "}${b.steps.toLocaleString()} steps`;
      passed.textContent = `${moved.to < moved.from ? "back " : ""}past ${b.entries.toLocaleString()} trace ${b.entries === 1 ? "entry" : "entries"}${spent}`;
      passed.title = b.steps === undefined ? "The kernel told no steps with these entries" : b.exact ? "The steps the evaluation spent between the two entries" : "The kernel tells the steps with some kinds of entry only: these are the steps between the nearest entries before each that carry them";
    }
  };

  /** Takes a step to an entry, and says what the step passed. */
  const go = (to: number | undefined): void => {
    const from = selected;
    moved = from === undefined || to === undefined || from === to ? undefined : { from, to };
    select(to);
  };
  /** Shows the entries the boxes and the search leave, keeping the selection where it can. */
  const review = (): void => {
    view = { own: ownBox.checked, hidden: kindBoxes.filter((k) => !k.box.checked).map((k) => k.kind), done: doneBox.checked, find: find.value };
    list = shown(r, view);
    moved = undefined;
    scroller.scrollTop = 0;
    select(kept(list, selected));
  };

  /** Selects a thing: the list scrolls to it, the text shows its part, the values pane shows what it names. */
  const select = (thing: number | undefined, scroll = true): void => {
    selected = thing;
    if (thing !== undefined) {
      const at = r.things[thing].at;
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
  };

  // ---- What a person does ---------------------------------------------------------------------------------
  for (const box of [ownBox, doneBox, ...kindBoxes.map((k) => k.box)]) box.addEventListener("change", review);
  find.addEventListener("input", review);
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
    if (on.tagName === "SELECT" || (on.tagName === "INPUT" && (on as HTMLInputElement).type !== "checkbox") || e.metaKey || e.ctrlKey || e.altKey) return;
    const coarse = ({ l: 1, o: 2, u: 3, m: 4 } as Record<string, number>)[e.key.toLowerCase()];
    const to =
      e.key === "ArrowRight" || e.key === "j" ? steps[0].to(1)
      : e.key === "ArrowLeft" || e.key === "k" ? steps[0].to(-1)
      : coarse !== undefined ? steps[coarse].to(e.shiftKey ? -1 : 1)
      : e.key === "Home" ? list[0]
      : e.key === "End" ? list[list.length - 1]
      : undefined;
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });
  window.addEventListener("resize", drawRows);

  select(selected);
}

start();
