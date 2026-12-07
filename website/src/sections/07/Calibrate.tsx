// A grader is a classifier. Twenty made-up attempts, each with the share of the grader's checks it
// passes and whether it really does the task. The strictness slider sets the share needed to pass,
// and the confusion matrix shows what that costs in false accepts and false rejects.
import { useState } from "preact/hooks"
import ChartFrame from "../../components/charts/ChartFrame.tsx"
import { Icon } from "../../components/Icon.tsx"

export interface Labelled {
  readonly score: number
  readonly good: boolean
}

export default function Calibrate({ attempts }: { attempts: ReadonlyArray<Labelled> }) {
  const [threshold, setThreshold] = useState(60)
  const accepted = (a: Labelled) => a.score >= threshold
  const count = (pass: boolean, good: boolean) => attempts.filter((a) => accepted(a) === pass && a.good === good).length
  const cells = [
    { pass: true, good: true, tag: "True accept", label: "Accepted, and does the task", kind: "right" },
    { pass: true, good: false, tag: "False accept", label: "Ships a broken attempt", kind: "wrong" },
    { pass: false, good: true, tag: "False reject", label: "Throws away good work", kind: "wrong" },
    { pass: false, good: false, tag: "True reject", label: "Refused, and does not do the task", kind: "right" },
  ] as const
  return (
    <ChartFrame
      kind="illustrative"
      title="One grader, twenty labelled attempts"
      note="Twenty made-up attempts. Each has the share of the grader's checks it passes, and a label from a person who checked it by hand."
    >
      <div class="cal">
        <div class="cal-strip" aria-label="Attempts by the share of checks they pass">
          <span class="cal-line" aria-hidden="true" />
          <span class="cal-threshold" style={{ left: `${threshold}%`, "--rest": String(100 - threshold) } as Record<string, string>} aria-hidden="true"><span>pass from here</span></span>
          {attempts.map((a, i) => (
            <span
              key={i}
              class={`cal-dot ${a.good ? "is-good" : "is-bad"} ${accepted(a) ? "is-accepted" : ""}`}
              style={{ left: `${a.score}%`, top: `${a.good ? 25 : 75}%` }}
              title={`${a.score}% of checks, ${a.good ? "does the task" : "does not"}`}
            >
              <Icon name={a.good ? "check" : "cross"} />
            </span>
          ))}
          <span class="cal-row-label" style={{ top: "25%" }}>does the task</span>
          <span class="cal-row-label" style={{ top: "75%" }}>does not</span>
        </div>
        <div class="cal-axis" aria-hidden="true"><span>0%</span><span>share of checks passed</span><span>100%</span></div>
        <label class="slider">
          <span class="slider-label">Strictness: share of checks needed to pass</span>
          <input type="range" min={0} max={100} step={2} value={threshold} onInput={(e) => setThreshold(Number((e.currentTarget as HTMLInputElement).value))} />
          <output class="slider-value">{threshold}%</output>
        </label>
        <div class="cal-matrix" role="table" aria-label="Grader verdict against the label">
          <div role="row" class="cal-mrow cal-mhead">
            <span role="columnheader" />
            <span role="columnheader">Does the task</span>
            <span role="columnheader">Does not</span>
          </div>
          {[true, false].map((pass) => (
            <div role="row" key={String(pass)} class="cal-mrow">
              <span role="rowheader" class="cal-side">Grader says {pass ? "pass" : "fail"}</span>
              {[true, false].map((good) => {
                const cell = cells.find((c) => c.pass === pass && c.good === good)
                return (
                  <span role="cell" key={String(good)} class={`cal-cell is-${cell?.kind ?? "right"}`}>
                    <span class="cal-tag">{cell?.tag}</span>
                    <span class="cal-big">{count(pass, good)}</span>
                    <span>{cell?.label}</span>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </ChartFrame>
  )
}
