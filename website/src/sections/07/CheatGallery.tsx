// Behaviours METR reported in frontier models, one card at a time. The front says what the model
// did, with the move sketched in TypeScript. The room says what would catch it, then turns the card
// over to see what a grader would have to check.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"

export interface Cheat {
  readonly id: string
  readonly label: string
  /** What METR reports, in plain words. */
  readonly reported: string
  /** Model and task, as METR names them. */
  readonly where: string
  readonly html: string
  /** What a grader would have to check to refuse it. */
  readonly check: string
}

export default function CheatGallery({ cheats }: { cheats: ReadonlyArray<Cheat> }) {
  const [index, setIndex] = useState(0)
  const [turned, setTurned] = useState<ReadonlyArray<number>>([])
  const cheat = cheats[index]
  if (!cheat) return null
  const isTurned = turned.includes(index)
  return (
    <div class="cg">
      <ol class="cg-tabs" aria-label="Cheats">
        {cheats.map((c, i) => (
          <li key={c.id}>
            <button type="button" class="cg-tab" aria-current={i === index ? "step" : undefined} onClick={() => setIndex(i)}>
              <span class="cg-n">{i + 1}</span>
              {c.label}
              {turned.includes(i) && <Icon name="check" />}
            </button>
          </li>
        ))}
      </ol>
      <div class="cg-card card">
        <div class="cg-front">
          <p class="eyebrow">Reported: {cheat.where}</p>
          <p class="cg-reported">{cheat.reported}</p>
          <div class="cg-code code">
            <div class="code-head"><span class="code-file">The same move, sketched in TypeScript</span></div>
            <div class="code-body" dangerouslySetInnerHTML={{ __html: cheat.html }} />
          </div>
        </div>
        <div class={`cg-back ${isTurned ? "is-turned" : ""}`} aria-live="polite">
          <p class="eyebrow">What a grader would have to check</p>
          <p class="cg-check">{isTurned ? cheat.check : "?"}</p>
        </div>
      </div>
      <div class="code-controls">
        {!isTurned ? (
          <PredictButton key={index} prompt="What would a grader have to check to refuse this?" label="Turn it over" onReveal={() => setTurned([...turned, index])} />
        ) : index < cheats.length - 1 ? (
          <button type="button" class="btn btn-primary" onClick={() => setIndex(index + 1)}>
            Next card <Icon name="arrow" />
          </button>
        ) : (
          <p class="gl-done">Each check moves something out of the agent's reach: the answer, the clock, the comparison, the grader itself.</p>
        )}
      </div>
    </div>
  )
}
