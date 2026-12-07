// What a StrykerJS run costs, computed from a measured anchor. Sliders set the size of the change,
// how many mutants each line gets, and the number of workers.
import { useState } from "preact/hooks"
import ChartFrame, { type ChartSource } from "../../components/charts/ChartFrame.tsx"

export interface CostChartProps {
  /** Measured: seconds before the first mutant runs. */
  startup: number
  /** Measured: seconds of test run per mutant, on one worker. */
  perMutant: number
  /** Measured: StrykerJS's mutants per line of the exercise module. */
  strykerPerLine: number
  /** What the anchor was measured on, for the note. */
  anchor: string
  sources: ReadonlyArray<ChartSource>
}

const fmt = (s: number) => (s < 60 ? `${s.toFixed(s < 10 ? 1 : 0)} s` : s < 3600 ? `${(s / 60).toFixed(s < 600 ? 1 : 0)} min` : `${(s / 3600).toFixed(1)} h`)

export default function CostChart({ startup, perMutant, strykerPerLine, anchor, sources }: CostChartProps) {
  const [lines, setLines] = useState(60)
  const [perLine, setPerLine] = useState<"google" | "stryker">("stryker")
  const [workers, setWorkers] = useState(8)
  const density = perLine === "google" ? 1 : strykerPerLine
  const mutants = Math.round(lines * density)
  const seconds = startup + (mutants * perMutant) / workers
  const scale = [10, 60, 600, 3600, 36000]
  const pos = (s: number) => Math.min(100, (100 * Math.log10(Math.max(1, s))) / Math.log10(scale.at(-1) ?? 36000))
  return (
    <ChartFrame
      kind="computed"
      title="How long one StrykerJS run takes"
      formula="time ≈ start-up + mutants × seconds per mutant ÷ workers, where mutants = lines × mutants per line"
      note={`Start-up and seconds per mutant were measured on ${anchor}. Fitted to those runs: about ${startup} s of start-up and ${perMutant} s per mutant on one worker. ${strykerPerLine.toFixed(1)} mutants per line is what StrykerJS made on that module, counting only non-blank, non-comment lines; Google's tool makes at most 1. A slower test suite multiplies the second term.`}
      sources={sources}
    >
      <div class="cost">
        <div class="slider">
          <label class="slider-label" for="cost-lines">Lines mutated</label>
          <input id="cost-lines" type="range" min={0} max={4} step={0.05} value={Math.log10(lines)} onInput={(e) => setLines(Math.round(10 ** Number(e.currentTarget.value)))} />
          <span class="slider-value">{lines.toLocaleString("en-US")}</span>
        </div>
        <div class="cost-row" role="radiogroup" aria-label="Mutants per line">
          <span class="slider-label">Mutants per line</span>
          <button type="button" class="btn" role="radio" aria-checked={perLine === "stryker"} aria-pressed={perLine === "stryker"} onClick={() => setPerLine("stryker")}>
            StrykerJS, every mutant: {strykerPerLine.toFixed(1)}
          </button>
          <button type="button" class="btn" role="radio" aria-checked={perLine === "google"} aria-pressed={perLine === "google"} onClick={() => setPerLine("google")}>
            Google's tool: 1
          </button>
        </div>
        <div class="slider">
          <label class="slider-label" for="cost-workers">Workers (how many mutants StrykerJS tests at once, about one per CPU core)</label>
          <input id="cost-workers" type="range" min={1} max={16} step={1} value={workers} onInput={(e) => setWorkers(Number(e.currentTarget.value))} />
          <span class="slider-value">{workers}</span>
        </div>
        <p class="slider-label">Time for one run (logarithmic scale: each tick is 6 to 10 times the one before). The bar ends at the estimated time for one StrykerJS run.</p>
        <div class="cost-meter" role="img" aria-label={`About ${fmt(seconds)}`}>
          <span style={{ width: `${pos(seconds)}%` }} />
          {scale.map((s) => (
            <i key={s} style={{ left: `${pos(s)}%` }}>
              <b>{fmt(s)}</b>
            </i>
          ))}
        </div>
        <p class="cad-read">
          <strong>{mutants.toLocaleString("en-US")}</strong> mutants: about <strong>{fmt(seconds)}</strong> ({startup} + {mutants.toLocaleString("en-US")} × {perMutant} ÷ {workers}).
        </p>
      </div>
    </ChartFrame>
  )
}
