// The trace page: draws a recording in a browser.
//
// Three panes. The text, with the part of the selected thing marked. The things the kernel told, one line
// each, in order. The values the selected thing names, each as its snapshot. Next and Previous step one
// thing told at a time, the fine scale of the plan's section 1.
//
// The page is one file: build.ts bundles this with model.ts and puts the recording beside it as data.
// What is shown and what comes next is decided in model.ts; this file only draws.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import { refusal, type Named, type Recording, type Span } from "../recording.js";
import { isOwn, kept, marked, onLines, position, shown, sourceName, step, summary, where, type View } from "./model.js";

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
  const previous = el("button", { type: "button", title: "The trace entry before (Left, or K)" }, "◀ Previous");
  const next = el("button", { type: "button", title: "The next trace entry (Right, or J)" }, "Next ▶");
  const standing = el("span", { class: "standing" });
  const ownBox = el("input", { type: "checkbox", id: "own" });
  ownBox.checked = view.own;
  const bar = el("div", { class: "bar" }, previous, next, standing, el("label", { for: "own" }, ownBox, " only the program's own text"));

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
  root.append(el("header", { class: "top" }, title, facts, bar), el("main", {}, sourcePane, thingsPane, valuesPane), printed);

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
      const row = el("div", { class: `line${line.inside !== "" ? " on" : ""}` }, el("span", { class: "number" }, String(i + 1)), el("span", { class: "count", title: count === undefined ? "" : `${count} of the trace entries shown start on this line` }, count === undefined ? "" : String(count)), code);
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
    previous.disabled = at <= 0;
    next.disabled = at < 0 || at >= list.length - 1;
  };

  /** Selects a thing: the list scrolls to it, the text shows its part, the values pane shows what it names. */
  const select = (thing: number | undefined, scroll = true): void => {
    selected = thing;
    if (thing !== undefined) {
      const at = r.things[thing].at;
      if (at !== undefined) source = at[0];
      if (scroll) {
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
  previous.addEventListener("click", () => select(step(list, selected, -1)));
  next.addEventListener("click", () => select(step(list, selected, 1)));
  ownBox.addEventListener("change", () => {
    view = { own: ownBox.checked };
    list = shown(r, view);
    select(kept(list, selected));
  });
  sourcePick.addEventListener("change", () => {
    source = Number(sourcePick.value);
    drawSource();
  });
  scroller.addEventListener("scroll", drawRows);
  rows.addEventListener("click", (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-thing]");
    if (row !== null) select(Number(row.dataset.thing), false);
  });
  document.addEventListener("keydown", (e) => {
    const on = e.target as HTMLElement;
    if (on.tagName === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;
    const to = e.key === "ArrowRight" || e.key === "j" ? step(list, selected, 1) : e.key === "ArrowLeft" || e.key === "k" ? step(list, selected, -1) : e.key === "Home" ? list[0] : e.key === "End" ? list[list.length - 1] : undefined;
    if (to === undefined) return;
    e.preventDefault();
    select(to);
  });
  window.addEventListener("resize", drawRows);

  select(selected);
}

start();
