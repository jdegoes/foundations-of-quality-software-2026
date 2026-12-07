// A recorded afternoon at a library's loan desk: requests on the left, replies on the right, and
// the desk's state at the cursor. "Find the first bad reply" replays the requests through the
// rules (a pure model) and stops at the first reply that differs from the one recorded.
import { useEffect, useRef, useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"
import { desk } from "../../snippets/09/library.ts"
import { deployed, play, replyText, requestText, sameReply, tape } from "./afternoon.ts"

const recorded = play(deployed)
const rules = play(desk)
const firstBad = tape.findIndex((entry, i) => {
  const expected = rules[i]?.reply
  return expected !== undefined && !sameReply(entry.reply, expected)
})

export default function Tape() {
  const [cursor, setCursor] = useState(0)
  const [found, setFound] = useState(false)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const box = list.current
    const row = box?.children[cursor] as HTMLElement | undefined
    if (!box || !row) return
    const top = row.offsetTop
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 2
  }, [cursor])

  const entry = tape[cursor]
  const state = recorded[cursor]?.state ?? {}
  const bad = found ? tape[firstBad] : undefined
  const expected = found ? rules[firstBad]?.reply : undefined
  // Who reserved the book that came back, and when: the context for the bad reply.
  const book = bad?.request.book
  const reservations = found && book
    ? tape.slice(0, firstBad).flatMap((e, i) => (e.request._tag === "Reserve" && e.request.book === book ? [{ i, who: e.request.who, at: e.at }] : []))
    : []

  return (
    <div class="tp">
      <div class="tp-grid">
        <div class="tp-log card">
          <div class="tp-head" aria-hidden="true">
            <span>#</span><span>time</span><span>request</span><span>reply</span>
          </div>
          <ol ref={list} class="tp-rows">
            {tape.map((e, i) => {
              const cls = [
                i === cursor ? "is-cursor" : "",
                found && i === firstBad ? "is-bad" : "",
                reservations.some((r) => r.i === i) ? "is-context" : "",
                i > cursor ? "is-later" : "",
              ].join(" ")
              return (
                <li key={i} class={cls}>
                  <button type="button" onClick={() => setCursor(i)} aria-current={i === cursor ? "true" : undefined}>
                    <span class="tp-n">{i + 1}</span>
                    <span class="tp-at">{e.at}</span>
                    <span class="tp-req">{requestText(e.request)}</span>
                    <span class="tp-rep">{replyText(e.reply)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        <div class="tp-side">
          <div class="tp-state card" aria-live="polite">
            <p class="eyebrow">The desk after request {cursor + 1}, at {entry?.at}</p>
            <table>
              <thead><tr><th scope="col">Book</th><th scope="col">With</th><th scope="col">In line</th></tr></thead>
              <tbody>
                {["Dune", "Emma", "Kindred"].map((b) => {
                  const s = state[b]
                  const where = !s ? "on the shelf" : s.lentTo ? `lent to ${s.lentTo}` : s.heldFor ? `held for ${s.heldFor}` : "on the shelf"
                  return (
                    <tr key={b}>
                      <th scope="row">{b}</th>
                      <td>{where}</td>
                      <td>{s && s.queue.length > 0 ? s.queue.join(", ") : "nobody"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {bad && expected && (
            <div class="tp-found card">
              <p class="tp-found-head"><span class="stamp stamp-bad"><Icon name="cross" />Request {firstBad + 1}</span> {bad.at}, {requestText(bad.request)}</p>
              <p><span class="tp-k">Recorded</span> {replyText(bad.reply)}</p>
              <p><span class="tp-k">The rules</span> {replyText(expected)}</p>
              <p class="tp-why">
                {reservations.map((r) => `${r.who} reserved it at ${r.at}`).join(", then ")}. A returned book goes to the first in line.
              </p>
            </div>
          )}
        </div>
      </div>

      <label class="slider">
        <span class="slider-label">Cursor</span>
        <input type="range" min={0} max={tape.length - 1} value={cursor} onInput={(e) => setCursor(Number(e.currentTarget.value))} />
        <output class="slider-value">{cursor + 1} of {tape.length}</output>
      </label>

      <div class="code-controls">
        {!found ? (
          <PredictButton prompt="Inspect the recorded requests. Which is the first reply that violates a rule?" label="Find the first bad reply" onReveal={() => { setFound(true); setCursor(firstBad) }} />
        ) : (
          <button type="button" class="btn btn-quiet" onClick={() => { setFound(false); setCursor(0) }}>
            <Icon name="restart" />
            Start over
          </button>
        )}
      </div>
    </div>
  )
}
