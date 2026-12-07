// "Review again, check again": the four recorded Opus reviews of the five error-handling bugs, one
// per press, beside the check, which reports the same five every time. The bugs are named by number
// only, as the record numbers them, so nothing here describes a bug. Every value comes from trials.ts.
import { useState } from "preact/hooks"

export interface RunAgainProps {
  who: string
  planted: number
  /** Which bugs each recorded review found, by number, in the order they were made. */
  reviews: ReadonlyArray<ReadonlyArray<number>>
  checkName: string
  checkFound: number
}

export default function RunAgain({ who, planted, reviews, checkName, checkFound }: RunAgainProps) {
  const [review, setReview] = useState(-1)
  const [runs, setRuns] = useState(0)
  const all = Array.from({ length: planted }, (_, i) => i + 1)
  const current = review >= 0 ? reviews[review % reviews.length] : undefined
  const marks = (found: ReadonlyArray<number>) => (
    <span class="again-bugs">
      {all.map((n) => (
        <span key={n} class={`again-bug ${found.includes(n) ? "is-found" : "is-missed"}`} title={found.includes(n) ? `bug ${n}: found` : `bug ${n}: missed`}>
          {n}
        </span>
      ))}
    </span>
  )
  return (
    <div class="again">
      <div class="again-col again-reader">
        <p class="again-who"><i class="key key-reader" />{who}, one fresh review</p>
        <button type="button" class="btn" onClick={() => setReview(review + 1)}>{review < 0 ? "Review" : "Review again"}</button>
        <p class="again-out" aria-live="polite">
          {current ? (
            <>
              Review {(review % reviews.length) + 1} of {reviews.length}: found {current.length} of {planted}. {marks(current)}
            </>
          ) : (
            "Not reviewed yet."
          )}
        </p>
      </div>
      <div class="again-col again-check">
        <p class="again-who"><i class="key key-check" /><code>{checkName}</code></p>
        <button type="button" class="btn" onClick={() => setRuns(runs + 1)}>{runs === 0 ? "Check" : "Check again"}</button>
        <p class="again-out" aria-live="polite">
          {runs > 0 ? (
            <>
              Run {runs}: found {checkFound} of {planted}. {marks(all.slice(0, checkFound))}
            </>
          ) : (
            "Not run yet."
          )}
        </p>
      </div>
    </div>
  )
}
