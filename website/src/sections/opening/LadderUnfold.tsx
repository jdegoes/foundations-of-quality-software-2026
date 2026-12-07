// The ladder, one rung at a time. Each rung moves one class of defect off the reader and onto a
// machine. The instructor steps through it at the end of the opening.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"

export interface UnfoldRung {
  readonly label: string
  readonly catches: string
  readonly href?: string
}

export default function LadderUnfold({ rungs }: { rungs: ReadonlyArray<UnfoldRung> }) {
  const [shown, setShown] = useState(1)
  return (
    <div class="unfold">
      <ol class="unfold-list">
        {rungs.map((r, i) => (
          <li key={r.label} class={`unfold-rung ${i < shown ? "is-shown" : ""} ${i === 0 ? "is-reader" : ""}`} aria-hidden={i >= shown}>
            <span class="unfold-n">{i === 0 ? "·" : i - 1}</span>
            <span class="unfold-label">{r.href && i < shown ? <a href={r.href}>{r.label}</a> : r.label}</span>
            <span class="unfold-catches">{r.catches}</span>
          </li>
        ))}
      </ol>
      <div class="code-controls">
        <button type="button" class="btn btn-primary" disabled={shown >= rungs.length} onClick={() => setShown(shown + 1)}>
          Next rung <Icon name="arrow" />
        </button>
        <button type="button" class="btn btn-quiet" disabled={shown >= rungs.length} onClick={() => setShown(rungs.length)}>Show all</button>
        <button type="button" class="btn btn-quiet" disabled={shown <= 1} onClick={() => setShown(1)}>
          <Icon name="restart" />Start over
        </button>
      </div>
    </div>
  )
}
