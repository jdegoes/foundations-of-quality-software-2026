// Testing imperative code with properties, in brief: steps as data, played into the real code and a
// model, compared after each step; the failing list then shrinks. Runs in the page (steps.ts), seed 2.
import { useMemo, useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"
import { hunt, showStep, trace, type Step } from "./steps.ts"

const SEED = 2

function Table({ steps }: { steps: ReadonlyArray<Step> }) {
  const rows = trace(steps)
  return (
    <table class="stp-table">
      <thead>
        <tr><th>Step</th><th>Real</th><th>Model</th><th /></tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} class={r.agree ? "" : "is-diverged"}>
            <td><code>{showStep(r.step)}</code></td>
            <td><code>[{r.real.join(", ")}]</code></td>
            <td><code>[{r.model.join(", ")}]</code></td>
            <td>
              <span class={`stamp ${r.agree ? "stamp-good" : "stamp-bad"}`}>
                <Icon name={r.agree ? "check" : "cross"} />
                {r.agree ? "agree" : "differ"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Where a trace first differs, in words, or "" if it never does. */
function differ(rows: ReadonlyArray<ReturnType<typeof trace>[number]>): string {
  const last = rows[rows.length - 1]
  if (!last || last.agree) return ""
  const before = rows[rows.length - 2]?.real ?? []
  return `They first differ at step ${rows.length}, ${showStep(last.step)}. That item is already in the list [${before.join(", ")}], so the real code returns the list unchanged, while the model moves it to the front.`
}

export default function Steps({ typeHtml, realHtml, modelHtml }: { typeHtml: string; realHtml: string; modelHtml: string }) {
  const found = useMemo(() => hunt(SEED), [])
  const firstDiff = useMemo(() => (found.ok ? [] : trace(found.original)), [found])
  const [stage, setStage] = useState<"start" | "played" | "shrunk">("start")
  if (found.ok) return <p>No difference found from seed {SEED}.</p>
  return (
    <div class="stp">
      <div class="stp-cols">
        <div class="stp-code">
          <div class="code stp-type"><div class="code-head"><span class="code-file">steps.ts: the steps and the harness</span></div><div class="code-body" dangerouslySetInnerHTML={{ __html: typeHtml }} /></div>
          <div class="code stp-type"><div class="code-head"><span class="code-file">The real code</span></div><div class="code-body" dangerouslySetInnerHTML={{ __html: realHtml }} /></div>
          <div class="code stp-type"><div class="code-head"><span class="code-file">The model</span></div><div class="code-body" dangerouslySetInnerHTML={{ __html: modelHtml }} /></div>
        </div>
        <div class="stp-right">
          <p class="stp-sub">Generated steps, seed {SEED}</p>
          <ol class="stp-cards">
            {found.original.map((s, i) => (
              <li key={i}><code>{showStep(s)}</code></li>
            ))}
          </ol>
          {stage === "start" && <PredictButton prompt="Read the real code and the model, then follow these steps through both, starting from an empty list. Do they agree after every step? If not, at which step do they first differ?" label="Play" onReveal={() => setStage("played")} />}
          {stage !== "start" && <Table steps={stage === "shrunk" ? found.shrunk : found.original} />}
          {stage === "played" && <p class="stp-done">No. {differ(firstDiff)}</p>}
          {stage === "played" && (
            <button type="button" class="btn btn-primary" onClick={() => setStage("shrunk")}>
              Shrink the steps
            </button>
          )}
          {stage === "shrunk" && (
            <p class="stp-done">
              The original {found.original.length} steps shrink to these {found.shrunk.length}: <code>{found.shrunk.map(showStep).join(", ")}</code>. {differ(trace(found.shrunk))} The bug: viewing an item already in the list does not move it to the front.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
