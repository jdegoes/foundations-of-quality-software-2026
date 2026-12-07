// What a list of claimed bugs costs to check by hand, against running the same number of failing
// tests. Every figure is computed from the sliders; the defaults are illustrative.
import { useState } from "preact/hooks"
import ChartFrame from "../../components/charts/ChartFrame.tsx"

interface Knob {
  readonly id: "findings" | "precision" | "minutes" | "seconds" | "read"
  readonly label: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly unit: string
}

const KNOBS: ReadonlyArray<Knob> = [
  { id: "findings", label: "Claimed bugs", min: 5, max: 200, step: 5, unit: "" },
  { id: "precision", label: "Share that are real", min: 5, max: 100, step: 5, unit: "%" },
  { id: "minutes", label: "Minutes to check one claim by hand", min: 5, max: 120, step: 5, unit: " min" },
  { id: "seconds", label: "Seconds to run one failing test", min: 1, max: 30, step: 1, unit: " s" },
  { id: "read", label: "Minutes to read one failing test", min: 1, max: 30, step: 1, unit: " min" },
]

const hours = (minutes: number) => (minutes >= 600 ? `${Math.round(minutes / 60)} h` : `${(minutes / 60).toFixed(1)} h`)

export default function TriageBill() {
  const [v, setV] = useState({ findings: 40, precision: 20, minutes: 30, seconds: 3, read: 3 })
  const byHand = v.findings * v.minutes
  const wasted = Math.round(v.findings * (1 - v.precision / 100)) * v.minutes
  const real = Math.round(v.findings * (v.precision / 100))
  // Each failing test still has to be read, to check it fails for the reason it claims.
  const testMinutes = v.findings * (v.seconds / 60 + v.read)
  return (
    <ChartFrame
      kind="computed"
      title="The bill for one list of findings"
      formula="by hand = claims × minutes to check; false alarms = claims × (1 − share real) × minutes to check; as tests = claims × (seconds to run + minutes to read)"
      note="The starting values are made up. Set them to your own team's numbers."
    >
      <div class="tb">
        <div class="tb-knobs">
          {KNOBS.map((k) => (
            <label key={k.id} class="slider">
              <span class="slider-label">{k.label}</span>
              <input
                type="range"
                min={k.min}
                max={k.max}
                step={k.step}
                value={v[k.id]}
                onInput={(e) => setV({ ...v, [k.id]: Number((e.currentTarget as HTMLInputElement).value) })}
              />
              <output class="slider-value">{v[k.id]}{k.unit}</output>
            </label>
          ))}
        </div>
        <div class="tb-totals">
          <div class="tile tile-reader">
            <div class="tile-who">Checking every claim by hand</div>
            <div class="tile-big">{hours(byHand)}</div>
            <div class="tile-sub">{hours(wasted)} of it on false alarms. {real} real bugs at the end.</div>
          </div>
          <div class="tile tile-check">
            <div class="tile-who">Running and reading every claim as a failing test</div>
            <div class="tile-big">{testMinutes >= 120 ? hours(testMinutes) : `${Math.round(testMinutes)} min`}</div>
            <div class="tile-sub">Review each failing test to confirm that the failure demonstrates a rule violation. This estimate excludes reports whose tests do not fail.</div>
          </div>
        </div>
      </div>
    </ChartFrame>
  )
}
