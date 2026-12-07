// Predict before you reveal. The room commits to an answer, then the reveal unlocks.
//
// PredictButton is the control for use inside other islands: its action stays locked until
// someone presses "Everyone has guessed". PredictReveal wraps any content from an Astro page and
// keeps it hidden until the same two steps are done.
import type { ComponentChildren } from "preact"
import { useState } from "preact/hooks"
import { Icon } from "./Icon.tsx"

export interface PredictButtonProps {
  /** The question the room answers before the reveal. One sentence. */
  prompt: string
  /** The action, such as "Run the compiler". */
  label: string
  onReveal: () => void
  /** Disable the action once it has been used. */
  done?: boolean
}

export function PredictButton({ prompt, label, onReveal, done = false }: PredictButtonProps) {
  const [ready, setReady] = useState(false)
  return (
    <div class={`predict ${ready ? "is-ready" : "is-locked"}`}>
      <div class="predict-ask">
        <span class="predict-tag">{ready ? <Icon name="check" /> : null}{ready ? "Guesses in" : "Guess first"}</span>
        <p class="predict-prompt">{prompt}</p>
        {!ready && (
          <button type="button" class="btn" onClick={() => setReady(true)}>
            Everyone has guessed
          </button>
        )}
      </div>
      <span class="predict-go">
        <button type="button" class="btn btn-primary predict-action" disabled={!ready || done} onClick={onReveal}>
          {!ready && <Icon name="lock" />}
          {label}
        </button>
        <span class="predict-hint" aria-live="polite">{ready ? (done ? "" : "Unlocked") : "Locked until you guess"}</span>
      </span>
    </div>
  )
}

export interface PredictRevealProps {
  prompt: string
  /** The reveal button's label. Defaults to "Show". */
  label?: string
  children?: ComponentChildren
}

export default function PredictReveal({ prompt, label = "Show", children }: PredictRevealProps) {
  const [shown, setShown] = useState(false)
  return (
    <div class="predict-reveal">
      {!shown && <PredictButton prompt={prompt} label={label} onReveal={() => setShown(true)} />}
      <div class="predict-content" hidden={!shown}>
        {children}
      </div>
    </div>
  )
}
