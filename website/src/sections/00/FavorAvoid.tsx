// Habits to favour and to avoid, as cards. Each card turns over to show a short before and after.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"

export interface Habit {
  readonly id: string
  readonly title: string
  readonly before: string
  readonly after: string
}

function Card({ habit, side }: { habit: Habit; side: "favor" | "avoid" }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <li class={`habit habit-${side} ${flipped ? "is-flipped" : ""}`}>
      <button type="button" class="habit-btn" aria-expanded={flipped} onClick={() => setFlipped(!flipped)}>
        {!flipped ? (
          <span key="front" class="habit-face habit-front">
            <span class="habit-title" dangerouslySetInnerHTML={{ __html: habit.title }} />
            <Icon name="flip" class="habit-icon" />
          </span>
        ) : (
          <span key="back" class="habit-face habit-back">
            <span class="habit-back-title" dangerouslySetInnerHTML={{ __html: habit.title }} />
            <span class="habit-pair">
              <span class="habit-tag tag-before">Instead of</span>
              <span class="habit-code" dangerouslySetInnerHTML={{ __html: habit.before }} />
            </span>
            <span class="habit-pair">
              <span class="habit-tag tag-after">Write</span>
              <span class="habit-code" dangerouslySetInnerHTML={{ __html: habit.after }} />
            </span>
          </span>
        )}
      </button>
    </li>
  )
}

export default function FavorAvoid({ favor, avoid }: { favor: ReadonlyArray<Habit>; avoid: ReadonlyArray<Habit> }) {
  return (
    <div class="habits">
      <div class="habits-col">
        <h3 class="habits-head habits-favor"><Icon name="check" />Favour</h3>
        <ul>{favor.map((h) => <Card key={h.id} habit={h} side="favor" />)}</ul>
      </div>
      <div class="habits-col">
        <h3 class="habits-head habits-avoid"><Icon name="cross" />Avoid</h3>
        <ul>{avoid.map((h) => <Card key={h.id} habit={h} side="avoid" />)}</ul>
      </div>
    </div>
  )
}
