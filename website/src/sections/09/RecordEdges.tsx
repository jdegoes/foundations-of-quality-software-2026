// Record at the edges. The program sits in the middle and never changes. In record mode each edge
// passes the world through and writes what it saw onto the tape; in replay mode each edge reads the
// tape instead, and the world is not touched.
import { useState } from "preact/hooks"

type Mode = "record" | "replay"

const EDGES: ReadonlyArray<{ readonly edge: string; readonly world: string }> = [
  { edge: "Clock", world: "the real time" },
  { edge: "Random", world: "a random number" },
  { edge: "Ids", world: "a freshly generated id" },
  { edge: "Arrival order", world: "which request finishes first" },
  { edge: "Network", world: "another server's reply" },
  { edge: "Environment", world: "time zone, locale, settings" },
]

export default function RecordEdges() {
  const [mode, setMode] = useState<Mode>("record")
  const replay = mode === "replay"
  return (
    <div class={`re re-${mode}`}>
      <div class="re-pick" role="group" aria-label="Mode">
        <button type="button" class="btn" aria-pressed={!replay} onClick={() => setMode("record")}>Record</button>
        <button type="button" class="btn" aria-pressed={replay} onClick={() => setMode("replay")}>Replay</button>
      </div>
      <div class="re-board card">
        <div class="re-world">
          <p class="eyebrow">The world</p>
          {EDGES.map((e) => (
            <span key={e.edge} class="re-src">{e.world}</span>
          ))}
        </div>
        <div class="re-edges">
          <p class="eyebrow">Edges</p>
          {EDGES.map((e) => (
            <span key={e.edge} class="re-edge">
              <span class="re-arrow re-in" aria-hidden="true" />
              <strong>{e.edge}</strong>
              <span class="re-what">{replay ? "reads the tape" : "passes it on, and writes it down"}</span>
              <span class="re-arrow re-out" aria-hidden="true" />
            </span>
          ))}
          <div class="re-tape" aria-label={replay ? "The tape, being read" : "The tape, being written"}>
            <span class="re-tape-dir" aria-hidden="true">{replay ? "↑" : "↓"}</span>
            <span>tape: 13:02:07.412 · 0.7302 · 0.9211 · Europe/Berlin · …</span>
          </div>
        </div>
        <div class="re-program">
          <p class="eyebrow">The program</p>
          <div class="re-box">
            <strong>checkout</strong>
            <span>the same code in both modes</span>
          </div>
        </div>
      </div>
      <p class="re-say" aria-live="polite">
        {replay
          ? "Replay: every value the program reads comes off the tape, in the order it was written. Nothing outside is touched, so the run comes out the same."
          : "Record: the program runs against the real world, and each edge writes down what came in."}
      </p>
    </div>
  )
}
