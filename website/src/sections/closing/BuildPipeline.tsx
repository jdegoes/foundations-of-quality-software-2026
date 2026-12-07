// "Build a pipeline under a budget": the room schedules each check on every commit, nightly, or not
// at all. The per-commit time is the sum of the measured one-run times on this page (an estimate:
// they were timed on different code, one after another). The table's twelve cases show as covered
// by a check built for them, partly covered, or left to a person.
import { useState } from "preact/hooks"
import { rungs } from "../../data/ladder.ts"
import { costs, matrixClasses } from "./costs.ts"

type When = "commit" | "nightly" | "off"
const BUDGET = 10

export default function BuildPipeline() {
  const checks = costs.filter((c) => c.rung > 0)
  const [when, setWhen] = useState<Readonly<Record<number, When>>>(() => Object.fromEntries(checks.map((c) => [c.rung, "off"])))
  const on = (rung: number) => (when[rung] ?? "off") !== "off"
  const commitSeconds = checks.filter((c) => when[c.rung] === "commit").reduce((s, c) => s + (c.check?.high ?? 0), 0)
  const over = commitSeconds > BUDGET
  const status = matrixClasses.map((d) => {
    const owner = Number(Object.entries(d.cells).find(([, v]) => v === "owns")?.[0] ?? 0)
    if (owner === 0) return { d, state: "person" as const }
    if (on(owner)) return { d, state: "covered" as const }
    const some = Object.entries(d.cells).some(([k, v]) => v === "sometimes" && Number(k) > 0 && on(Number(k)))
    return { d, state: some ? ("partly" as const) : ("open" as const) }
  })
  const covered = status.filter((s) => s.state === "covered").length
  const set = (rung: number, w: When) => setWhen((all) => ({ ...all, [rung]: w }))

  return (
    <div class="bp">
      <ul class="bp-checks">
        {checks.map((c) => {
          const timed = c.check?.high !== undefined
          return (
            <li key={c.rung} class="card">
              <span class="bp-name">{rungs[c.rung]!.label}</span>
              <span class="bp-cost">{timed ? `one run: ${c.check!.text}` : (c.short ?? "not timed")}</span>
              <span class="bp-when" role="group" aria-label={`When to run ${rungs[c.rung]!.label}`}>
                <button type="button" class="btn btn-sm" aria-pressed={when[c.rung] === "commit"} disabled={!timed} onClick={() => set(c.rung, "commit")}>Every commit</button>
                <button type="button" class="btn btn-sm" aria-pressed={when[c.rung] === "nightly"} onClick={() => set(c.rung, "nightly")}>{timed ? "Nightly" : "When needed"}</button>
                <button type="button" class="btn btn-sm" aria-pressed={when[c.rung] === "off"} onClick={() => set(c.rung, "off")}>Off</button>
              </span>
            </li>
          )
        })}
      </ul>
      <div class={`bp-result card ${over ? "is-over" : ""}`} aria-live="polite">
        <p><strong>Every commit: about {commitSeconds.toFixed(1)} s of a {BUDGET} s budget{over ? ", over budget" : ""}, no model tokens.</strong> An estimate: the sum of the one-run times above, measured on different code and assumed to run one after another.</p>
        <p>Of the table's {status.length} cases, {covered} are covered by a check built for them.</p>
        <ul class="bp-cases">
          {status.map(({ d, state }) => (
            <li key={d.id} class={`is-${state}`}>
              <span class="bp-tag">{state === "covered" ? "covered" : state === "partly" ? "partly" : state === "person" ? "a person" : "open"}</span> {d.example}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
