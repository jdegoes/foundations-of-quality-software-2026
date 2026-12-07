// Sort the errors: the room puts each card in a lane, then checks the sort. Most cards sort one
// way. A few come back as "it depends", and stay open until the beat on layers.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"

type Lane = "expected" | "defect"

export interface ErrorCard {
  readonly id: string
  readonly label: string
  /** null means it depends on who is asking. */
  readonly answer: Lane | null
  readonly why: string
}

const laneName: Record<Lane, string> = { expected: "Expected", defect: "Defect" }

export default function SortErrors({ cards }: { cards: ReadonlyArray<ErrorCard> }) {
  const [placed, setPlaced] = useState<Readonly<Record<string, Lane>>>({})
  const [checked, setChecked] = useState(false)
  const place = (id: string, lane: Lane) => setPlaced({ ...placed, [id]: lane })
  const sorted = cards.filter((c) => placed[c.id] !== undefined).length

  return (
    <div class="sort">
      <ul class="sort-cards">
        {cards.map((c) => {
          const lane = placed[c.id]
          const verdict = !checked ? null : c.answer === null ? "depends" : lane === undefined ? "unsorted" : lane === c.answer ? "agree" : "differ"
          return (
            <li key={c.id} class={`sort-card card ${verdict ? `is-${verdict}` : ""}`}>
              <span class="sort-label">{c.label}</span>
              <span class="sort-choice" role="group" aria-label={`Sort ${c.label}`}>
                {(["expected", "defect"] as const).map((l) => (
                  <button key={l} type="button" class="btn btn-sm" aria-pressed={lane === l} onClick={() => place(c.id, l)}>
                    {laneName[l]}
                  </button>
                ))}
              </span>
              {verdict && (
                <span class="sort-verdict">
                  <span class="sort-tag">
                    {verdict === "depends" ? <Icon name="flip" /> : verdict === "unsorted" ? null : <Icon name={verdict === "agree" ? "check" : "cross"} />}
                    {verdict === "depends" ? "It depends" : verdict === "agree" ? laneName[c.answer ?? "expected"] : `Answer: ${laneName[c.answer ?? "expected"]}`}
                  </span>
                  <span class="sort-why">{c.why}</span>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {checked && (
        <p class="reveal-answer">The cards a room is most likely to split on are the ones with no single answer: {cards.filter((c) => c.answer === null).map((c) => c.label).join(", ")}. Each is an expected error for one caller and a defect for another, so the answer depends on who receives it. The other {cards.filter((c) => c.answer !== null).length} have one answer.</p>
      )}
      {checked && (
        <p class="sort-after">Keep the "it depends" cards in mind. Later in this section, "File not found" gets its answer, and the same reasoning settles the other two.</p>
      )}
      <div class="code-controls">
        <span class="sort-count">{sorted} of {cards.length} sorted</span>
        {!checked ? (
          <>
            {sorted < cards.length && <span class="sort-hint">Sort all {cards.length} cards to check.</span>}
            <PredictButton prompt="Which cards will the room disagree on?" label="Check the sort" done={sorted < cards.length} onReveal={() => setChecked(true)} />
          </>
        ) : (
          <button type="button" class="btn btn-quiet" onClick={() => { setChecked(false); setPlaced({}) }}>
            <Icon name="restart" />
            Sort again
          </button>
        )}
      </div>
    </div>
  )
}
