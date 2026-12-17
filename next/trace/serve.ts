// The local server of a live session (chunk T4, ruling R3 of the plan).
//
// It holds the session (live.ts) and serves two things on a port of this machine only: the trace page, and
// the steps the page asks for. The page is the same one a recording is shown on; it is told it is live, and
// asks here where a step forward leaves what was recorded so far.
//
// Whose: the trace observer stream (lane T). Chunk T4 of docs/plans/trace-observer.md.

import * as http from "node:http";

import { page } from "./build.js";
import type { Live } from "./live.js";
import type { AgainAsked, AgainGave, EvaluateAsked, EvaluateGave, StepAsked, StepGave } from "./live-protocol.js";
import { firstDifference, isShown, stopsOf } from "./page/model.js";
import type { Recording } from "./recording.js";

/** The most entries one answer advances past before the page may look up: a long run is answered in parts. */
const ENTRIES = 20_000;

/** Takes a step of a session as a page asks for one, and says what the recording gained since `heard`. */
export function stepped(session: Live, asked: StepAsked, heard: { things: number; values: number; sources: number }): StepGave {
  const marks = new Set(asked.marks);
  const before = session.recording();
  const stops = stopsOf(before, asked.kind === "run" ? "mark" : asked.kind, asked.from, marks);
  // A marked line stops the run at any entry on it, shown or not: under the program's view a line inside a
  // function may have none that is shown, and a mark there must still stop.
  const toMark = asked.kind === "run" || asked.kind === "mark";
  const at = session.go((t, r) => (toMark || isShown(r, asked.view, t)) && stops(t), ENTRIES);
  const r = session.recording();
  const gave: StepGave = {
    thingsFrom: heard.things,
    things: r.things.slice(heard.things),
    valuesFrom: heard.values,
    values: r.values.slice(heard.values),
    sourcesFrom: heard.sources,
    sources: r.sources.slice(heard.sources),
    changed: session.changes().filter((i) => i < heard.things).map((i) => [i, r.things[i]] as const),
    ended: r.ended,
    standing: session.standing(),
    ...(at === undefined ? {} : { at }),
    ...(session.paused() === undefined ? {} : { pause: session.paused() }),
  };
  heard.things = r.things.length;
  heard.values = r.values.length;
  heard.sources = r.sources.length;
  return gave;
}

/** Evaluates an expression at the session's pause as a page asks, and says what the recording's values gained since `heard`. */
export function evaluatedFor(session: Live, asked: EvaluateAsked, heard: { things: number; values: number; sources: number }): EvaluateGave {
  const gave = session.evaluated(String(asked.text), Number(asked.within));
  const r = session.recording();
  const answer: EvaluateGave = { ...gave, valuesFrom: heard.values, values: r.values.slice(heard.values) };
  heard.values = r.values.length;
  return answer;
}

/**
 * Records a whole run of the program's text: as it was where `text` is undefined, else as edited. It is a run
 * of its own, apart from the session's.
 */
export type Rerun = (text: string | undefined) => Recording;

/**
 * Runs the text again as a page asks: a whole run of the text as edited, set against a whole run of the text
 * as it was. `kept` holds the run of the text as it was, which is made once. The first run of a text in a
 * kernel tells more than a later one, since it evaluates bindings of the language that later runs find
 * evaluated: so the text as it was is run once before the run that is kept.
 */
export function comparedFor(rerun: Rerun, asked: AgainAsked, kept: { before?: Recording }): AgainGave {
  if (kept.before === undefined) {
    rerun(undefined);
    kept.before = rerun(undefined);
  }
  const [before, after] = [kept.before, rerun(String(asked.text))];
  const differs = firstDifference(before, after, asked.view);
  return { before, after, ...(differs === undefined ? {} : { differs }) };
}

/**
 * Serves a session on a port of this machine, and gives the address of its page. One page at a time: the
 * server counts what it has sent, and a page opened again starts from the whole recording.
 */
export function serve(session: Live, port = 0, rerun?: Rerun): Promise<{ readonly url: string; close(): void }> {
  const heard = { things: 0, values: 0, sources: 0 };
  const kept: { before?: Recording } = {};
  const server = http.createServer((req, res) => {
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
      const r = session.recording();
      [heard.things, heard.values, heard.sources] = [r.things.length, r.values.length, r.sources.length];
      session.changes();
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end(page(r, { standing: session.standing(), ...(rerun === undefined ? {} : { again: true }), ...(session.paused() === undefined ? {} : { pause: session.paused() }) }));
      return;
    }
    if (req.method === "POST" && (req.url === "/step" || req.url === "/evaluate" || (req.url === "/again" && rerun !== undefined))) {
      const parts: Buffer[] = [];
      req.on("data", (c: Buffer) => parts.push(c));
      req.on("end", () => {
        try {
          const asked: unknown = JSON.parse(Buffer.concat(parts).toString("utf8"));
          const gave =
            req.url === "/step" ? stepped(session, asked as StepAsked, heard)
            : req.url === "/evaluate" ? evaluatedFor(session, asked as EvaluateAsked, heard)
            : comparedFor(rerun as Rerun, asked as AgainAsked, kept);
          res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
          res.end(JSON.stringify(gave));
        } catch (e) {
          res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
          res.end((e as Error).message);
        }
      });
      return;
    }
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => {
      const address = server.address();
      resolve({ url: `http://127.0.0.1:${typeof address === "object" && address !== null ? address.port : port}/`, close: () => void server.close() });
    });
  });
}
