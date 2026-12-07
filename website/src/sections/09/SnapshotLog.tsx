// Snapshot plus log. The log grows with every request; a snapshot saves the whole state now and
// then. A replay starts from the latest snapshot and reads only the requests since.
import { useState } from "preact/hooks"
import ChartFrame from "../../components/charts/ChartFrame.tsx"

export default function SnapshotLog() {
  const [total, setTotal] = useState(3700)
  const [every, setEvery] = useState(1000)
  const snapshots = Array.from({ length: Math.floor(total / every) }, (_, i) => (i + 1) * every)
  const latest = snapshots.at(-1) ?? 0
  const tail = total - latest
  const max = 5000
  const pct = (n: number) => `${(n / max) * 100}%`
  return (
    <ChartFrame kind="computed" title="What a replay has to read" formula="requests since the latest snapshot = all requests − requests at the latest snapshot">
      <div class="sl">
        <div class="sl-track" role="img" aria-label={`A log of ${total} requests with a snapshot every ${every}. A replay reads the last ${tail}.`}>
          <span class="sl-log" style={{ width: pct(total) }}><span class="sl-log-text">log</span></span>
          <span class="sl-tail" style={{ left: pct(latest), width: pct(tail) }} />
          {snapshots.map((s) => (
            <span key={s} class="sl-snap" style={{ left: pct(s) }} title={`snapshot at request ${s}`} />
          ))}
        </div>
        <div class="sl-labels" aria-hidden="true">
          {latest > 0 && <span class="sl-label sl-label-snap" style={{ left: pct(latest) }}>latest snapshot</span>}
          <span class="sl-label sl-label-tail" style={{ left: pct(total) }}>replay reads {tail.toLocaleString("en-US")}</span>
        </div>
        <label class="slider">
          <span class="slider-label">Requests so far</span>
          <input type="range" min={100} max={max} step={100} value={total} onInput={(e) => setTotal(Number(e.currentTarget.value))} />
          <output class="slider-value">{total.toLocaleString("en-US")}</output>
        </label>
        <label class="slider">
          <span class="slider-label">Snapshot every</span>
          <input type="range" min={250} max={2500} step={250} value={every} onInput={(e) => setEvery(Number(e.currentTarget.value))} />
          <output class="slider-value">{every.toLocaleString("en-US")}</output>
        </label>
        <p class="sl-say" aria-live="polite">
          From the start, a replay reads <strong>{total.toLocaleString("en-US")}</strong> requests. From the latest snapshot{latest > 0 ? ` at ${latest.toLocaleString("en-US")}` : ", which does not exist yet,"} it reads <strong>{tail.toLocaleString("en-US")}</strong>.
        </p>
      </div>
    </ChartFrame>
  )
}
