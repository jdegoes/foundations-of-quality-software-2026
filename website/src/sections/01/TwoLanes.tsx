// Two channels for two kinds of failure. An expected failure travels the upper lane and stops at
// the first handler that names it. A defect travels the lower lane, under every handler, to the
// edge of the program. Scripted: the steps are fixed, nothing runs.
import { useEffect, useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"

const stops = [
  { name: "reserve()", note: "where it starts" },
  { name: "checkout()", note: "handles OutOfStock" },
  { name: "HTTP handler", note: "" },
  { name: "Process edge", note: "logs and reports" },
] as const

type Kind = "expected" | "defect"

/** Where each kind of failure ends, as an index into `stops`. */
const end: Record<Kind, number> = { expected: 1, defect: 3 }
const outcome: Record<Kind, string> = {
  expected: "checkout() answers it: “Sold out.” The request goes on.",
  defect: "The typed error handler in checkout() does not handle this defect. It passes the HTTP handler too, and the process edge, the outermost handler, logs it and returns an error.",
}
const badge: Record<Kind, string> = { expected: "OutOfStock", defect: "TypeError" }

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function TwoLanes() {
  const [kind, setKind] = useState<Kind | null>(null)
  const [at, setAt] = useState(0)
  const [predicted, setPredicted] = useState(false)

  useEffect(() => {
    if (kind === null || at >= end[kind]) return
    const t = window.setTimeout(() => setAt(at + 1), reduced() ? 0 : 650)
    return () => window.clearTimeout(t)
  }, [kind, at])

  const send = (k: Kind) => {
    setKind(k)
    setAt(0)
  }
  const done = kind !== null && at >= end[kind]

  return (
    <div class="lanes">
      <div class="lanes-grid" style={{ "--lanes-at": kind === null ? 0 : at }}>
        <div class="lanes-head" aria-hidden="true">
          {stops.map((s) => (
            <div key={s.name} class="lanes-stop">
              <code>{s.name}</code>
              {s.note && <span>{s.note}</span>}
            </div>
          ))}
        </div>
        <div class="lanes-lane lanes-upper">
          <p class="lanes-label"><strong>Expected error</strong></p>
          <div class="lanes-track">
            <span class="lanes-gate" style={{ "--lanes-col": 1 }} aria-hidden="true">catchTag</span>
            {kind === "expected" && (
              <span class={`lanes-badge lanes-badge-expected ${done ? "is-done" : ""}`} style={{ "--lanes-col": at }}>
                {done && <Icon name="check" />}
                {badge.expected}
              </span>
            )}
          </div>
        </div>
        <div class="lanes-lane lanes-lower">
          <p class="lanes-label"><strong>Defect</strong></p>
          <div class="lanes-track">
            {kind === "defect" && (
              <span class={`lanes-badge lanes-badge-defect ${done ? "is-done" : ""}`} style={{ "--lanes-col": at }}>
                {done && <Icon name="bolt" />}
                {badge.defect}
              </span>
            )}
          </div>
        </div>
      </div>
      <p class="lanes-outcome" aria-live="polite">{done && kind !== null ? outcome[kind] : " "}</p>
      <dl class="lanes-defs">
        <div>
          <dt>Expected error</dt>
          <dd>A failure the caller can respond to, such as <code>OutOfStock</code>. It is represented in the Effect error type <code>E</code> and handled with a typed error handler.</dd>
        </div>
        <div>
          <dt>Defect</dt>
          <dd>A programming fault, such as a <code>TypeError</code> from reading a missing value, or an environmental failure that this operation cannot recover from. It is outside <code>E</code>, so typed error handlers do not see it.</dd>
        </div>
        <div>
          <dt><code>catchTag</code></dt>
          <dd>Effect's handler for one named expected error. Here <code>checkout()</code> uses <code>catchTag("OutOfStock", …)</code>.</dd>
        </div>
        <div>
          <dt>Process edge</dt>
          <dd>The outermost code of the program, which logs anything that reaches it and reports an error.</dd>
        </div>
      </dl>
      <div class="code-controls">
        {predicted ? (
          <>
            <button type="button" class="btn" onClick={() => send("expected")}>Send an expected failure</button>
            <button type="button" class="btn" onClick={() => send("defect")}>Send a defect</button>
          </>
        ) : (
          <PredictButton prompt="An expected failure and a defect both start in reserve(). Where does each one stop?" label="Send an expected failure" onReveal={() => { setPredicted(true); send("expected") }} />
        )}
      </div>
    </div>
  )
}
