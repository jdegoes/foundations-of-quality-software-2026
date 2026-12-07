// Where to catch defects. Concentric layers of a server; a defect starts in the middle and moves
// out. Run 1: typed handlers cannot touch it, and the edge logs it and answers 500. Run 2: a
// catch-all in the services layer swallows it, and the request "succeeds". A scripted simulation.
import { useEffect, useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"
import { onTabListKey } from "../../lib/tabs.ts"

const rings = ["Domain", "Services", "HTTP handler", "Process edge"] as const

interface Step {
  readonly ring: number
  readonly text: string
  readonly tone: "err" | "out" | "ok" | "muted"
}

const runs = {
  edge: {
    label: "Catch at the edge",
    prompt: "The services layer has catchTag handlers. Does the defect get past them?",
    steps: [
      { ring: 0, text: "domain: the price table returns null. TypeError.", tone: "err" },
      { ring: 1, text: "services: catchTag(\"OutOfStock\") does not match a defect.", tone: "muted" },
      { ring: 2, text: "HTTP handler: catchTags({ ... }) does not match it either.", tone: "muted" },
      { ring: 3, text: "edge: defect logged with its stack trace. Response: 500.", tone: "ok" },
    ],
    outcome: "Logged once, with the stack. The user sees an error, and someone can fix the table.",
  },
  sandbox: {
    label: "Catch-all in the middle",
    prompt: "Now services uses catchCause, which catches every failure, expected errors and defects alike (Effect calls the record of a failure its cause), and returns an empty cart. What does the user see?",
    steps: [
      { ring: 0, text: "domain: the price table returns null. TypeError.", tone: "err" },
      { ring: 1, text: "services: catchCause(() => Effect.succeed(emptyCart)) swallows it.", tone: "err" },
      { ring: 2, text: "HTTP handler: a success. Nothing to handle.", tone: "muted" },
      { ring: 3, text: "edge: response 200, an empty cart. Nothing logged.", tone: "muted" },
    ],
    outcome: "The request succeeds, the cart is empty, and no log line says why.",
  },
} as const satisfies Record<string, { label: string; prompt: string; steps: ReadonlyArray<Step>; outcome: string }>

type RunId = keyof typeof runs

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function DefectEdge() {
  const [run, setRun] = useState<RunId>("edge")
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)
  const steps = runs[run].steps

  useEffect(() => {
    if (!playing) return
    if (shown >= steps.length) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setShown(shown + 1), reduced() ? 0 : shown === 0 ? 150 : 800)
    return () => window.clearTimeout(t)
  }, [playing, shown, steps.length])

  const current = shown > 0 ? steps[shown - 1] : undefined
  const caughtAt = run === "edge" ? 3 : 1
  const finished = shown >= steps.length
  const pick = (id: RunId) => {
    setRun(id)
    setShown(0)
    setPlaying(false)
  }

  return (
    <div class="edge">
      <div class="tabs edge-tabs" role="tablist" aria-label="Runs" onKeyDown={onTabListKey}>
        {(Object.keys(runs) as RunId[]).map((id, i) => (
          <button key={id} type="button" role="tab" aria-selected={run === id} tabIndex={run === id ? 0 : -1} class="tab" onClick={() => pick(id)}>
            Run {i + 1}: {runs[id].label}
          </button>
        ))}
      </div>
      <div class="edge-body">
        <svg class="edge-rings" viewBox="0 0 320 320" role="img" aria-label={`Four layers, from the domain in the middle to the process edge outside. ${current ? current.text : "Not run yet."}`}>
          {[...rings].reverse().map((name, ri) => {
            const i = rings.length - 1 - ri
            const r = 40 + i * 36
            const lit = current?.ring === i
            const catches = finished && i === caughtAt
            return (
              <g key={name} class={`edge-ring ${lit ? "is-lit" : ""} ${catches ? (run === "edge" ? "is-good" : "is-bad") : ""}`}>
                <circle cx="160" cy="160" r={r} />
                <text x="160" y={160 - r + 16} text-anchor="middle">{name}</text>
              </g>
            )
          })}
          {current && (
            <circle class={`edge-dot ${run === "sandbox" && shown > 1 ? "is-swallowed" : ""}`} cx={160 + 40 + Math.min(current.ring, run === "sandbox" ? 1 : 3) * 36 - 18} cy="160" r="9" />
          )}
        </svg>
        <div class="edge-log">
          <div class="run"><pre class="run-body" aria-live="polite">
            {steps.slice(0, shown).map((s, i) => (
              <span key={i} class={`run-line tone-${s.tone}`}>{s.text}</span>
            ))}
            {shown === 0 && <span class="run-line tone-muted">Not run yet</span>}
          </pre></div>
          {finished && (
            <p class={`edge-outcome ${run === "edge" ? "is-good" : "is-bad"}`}>
              <Icon name={run === "edge" ? "check" : "cross"} />
              {runs[run].outcome}
            </p>
          )}
          <div class="code-controls">
            {shown === 0 ? (
              <PredictButton key={run} prompt={runs[run].prompt} label="Play" onReveal={() => setPlaying(true)} />
            ) : (
              <button type="button" class="btn btn-quiet" onClick={() => { setShown(0); setPlaying(false) }}>
                <Icon name="restart" />
                Restart
              </button>
            )}
          </div>
        </div>
      </div>
      <p class="edge-note">A scripted simulation. Nothing runs.</p>
    </div>
  )
}
