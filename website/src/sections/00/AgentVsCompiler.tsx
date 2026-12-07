// Opus reading the types trial's JavaScript copy, against tsc on the same code. Measured.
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

const thousands = (n: number) => `${Math.round(n / 1000)}k`

export default function AgentVsCompiler(p: AgentVsCompilerProps) {
  const [r0, r1] = p.readSeconds
  const [t0, t1] = p.readTokens
  const [c0, c1] = p.checkSeconds
  const checkLabel = c0 === c1 ? `${c0.toFixed(1)} s` : `${c0.toFixed(1)}–${c1.toFixed(1)} s`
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
            { label: "tsc", value: c1, series: "check" as const, valueLabel: checkLabel },
          ]}
        />
        <dl class="avc-facts">
          <div><dt>Found</dt><dd><span class="key key-reader" />Opus: {p.readFound.map((f) => `${f} of ${p.planted}`).join(", ")}<span class="avc-sep"> · </span><span class="key key-check" />tsc: {p.checkFound} of {p.planted}</dd></div>
          <div><dt>Tokens per review or run</dt><dd><span class="key key-reader" />Opus: {thousands(t0)} and {thousands(t1)}<span class="avc-sep"> · </span><span class="key key-check" />tsc: none</dd></div>
        </dl>
      </ChartFrame>
    </div>
  )
}
