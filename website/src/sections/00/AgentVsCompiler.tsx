// Opus reading the types trial's JavaScript copy, against tsc on the same code. Measured, then
// multiplied by a "changes per day" slider (computed).
import { useState } from "preact/hooks"
import BarChart from "../../components/charts/BarChart.tsx"
import ChartFrame, { type ChartSource } from "../../components/charts/ChartFrame.tsx"

export interface AgentVsCompilerProps {
  planted: number
  readFound: ReadonlyArray<number>
  readSeconds: readonly [number, number]
  readTokens: readonly [number, number]
  checkFound: number
  checkSeconds: readonly [number, number]
  readSource: ChartSource
  checkSource: ChartSource
}

const hours = (s: number) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : s >= 60 ? `${Math.round(s / 60)} min` : `${Math.round(s)} s`)
const millions = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1000)}k`)

export default function AgentVsCompiler(p: AgentVsCompilerProps) {
  const [changes, setChanges] = useState(20)
  const [r0, r1] = p.readSeconds
  const [t0, t1] = p.readTokens
  const [c0, c1] = p.checkSeconds
  // "23 min–33 min" reads better as "23–33 min".
  const span = (a: string, b: string) => {
    if (a === b) return a
    const [na, ua] = a.split(" ")
    const [nb, ub] = b.split(" ")
    return ua !== undefined && ua === ub ? `${na}–${nb} ${ua}` : `${a}–${b}`
  }
  return (
    <div class="avc">
      <ChartFrame kind="measured" title={`Seconds to find the same ${p.planted} type errors in a copy of the full polling server (about 4,500 lines) made for this experiment`} sources={[p.readSource, p.checkSource]}>
        <BarChart
          label="Seconds per review or run"
          log
          domain={[0.5, 200]}
          ticks={[1, 10, 100]}
          unit=" s"
          bars={[
            ...p.readFound.map((_, i) => ({ label: `Opus, review ${i + 1}`, value: i === 0 ? r0 : r1, series: "reader" as const, valueLabel: `${i === 0 ? r0 : r1} s` })),
            { label: "tsc", value: c1, series: "check" as const, valueLabel: span(`${c0.toFixed(1)}`, `${c1.toFixed(1)}`) + " s" },
          ]}
        />
        <dl class="avc-facts">
          <div><dt>Found</dt><dd><span class="key key-reader" />Opus: {p.readFound.map((f) => `${f} of ${p.planted}`).join(", ")}<span class="avc-sep"> · </span><span class="key key-check" />tsc: {p.checkFound} of {p.planted}</dd></div>
          <div><dt>Tokens per review or run</dt><dd><span class="key key-reader" />Opus: {millions(t0)} and {millions(t1)}<span class="avc-sep"> · </span><span class="key key-check" />tsc: none</dd></div>
        </dl>
      </ChartFrame>

      <ChartFrame kind="computed" title="Estimated daily checking cost" formula="changes per day × the measured cost of one whole-server review, or of one tsc run" note="Assumes each change is reviewed the way the experiment did it: one fresh session reading the whole server, about 4,500 lines. Reviewing only a diff costs less, and may find less.">
        <label class="slider">
          <span class="slider-label">Changes per day</span>
          <input type="range" min={1} max={200} value={changes} onInput={(e) => setChanges(Number(e.currentTarget.value))} />
          <output class="slider-value">{changes}</output>
        </label>
        <div class="avc-tiles">
          <div class="tile tile-reader">
            <p class="tile-who">Opus review</p>
            <p class="tile-big">{span(hours(changes * r0), hours(changes * r1))}</p>
            <p class="tile-sub">{span(millions(changes * t0), millions(changes * t1))} tokens a day</p>
          </div>
          <div class="tile tile-check">
            <p class="tile-who"><code>tsc</code></p>
            <p class="tile-big">{span(hours(changes * c0), hours(changes * c1))}</p>
            <p class="tile-sub">no tokens</p>
          </div>
        </div>
      </ChartFrame>
    </div>
  )
}
