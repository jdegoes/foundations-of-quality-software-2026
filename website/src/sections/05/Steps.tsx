// A teaser for section 08: steps as data. A generated list of View and Clear steps, played into a
// "recently viewed" list and into a model, shrunk to the shortest list where the two differ. Only
// the shrunk table is shown here; section 08 builds the technique in full. Runs in the page
// (steps.ts), seed 2.
import { useMemo } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { hunt, showStep, trace } from "./steps.ts"

const SEED = 2

export default function Steps() {
  const found = useMemo(() => hunt(SEED), [])
  if (found.ok) return <p>No difference found from seed {SEED}.</p>
  const rows = trace(found.shrunk)
  return (
    <div class="stp">
      <p class="stp-sub">
        From seed {SEED}, {found.original.length} generated steps shrink to these {found.shrunk.length}:
      </p>
      <table class="stp-table">
        <thead>
          <tr><th>Step</th><th>Real list</th><th>Model</th><th /></tr>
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
    </div>
  )
}
