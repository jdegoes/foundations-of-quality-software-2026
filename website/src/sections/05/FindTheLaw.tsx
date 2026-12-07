// Find the law: pick a function and a candidate law, predict, then run it on 100 generated inputs.
// It runs in the page, with the site's own small generator and shrinker (pbt.ts), from a shown seed.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"
import { inline } from "../../lib/inline.ts"
import { runLaw, views, type LawResult } from "./laws.ts"

const FIRST_SEED = 2026

export default function FindTheLaw() {
  const [subjectId, setSubjectId] = useState(views[0]?.id ?? "")
  const [lawId, setLawId] = useState(views[0]?.laws[0]?.id ?? "")
  const [seed, setSeed] = useState(FIRST_SEED)
  const [results, setResults] = useState<Record<string, LawResult>>({})
  /** One guess per function: once the room has guessed, its laws run straight away. */
  const [guessed, setGuessed] = useState<ReadonlyArray<string>>([])
  const subject = views.find((s) => s.id === subjectId) ?? views[0]
  if (!subject) return null
  const law = subject.laws.find((l) => l.id === lawId) ?? subject.laws[0]
  if (!law) return null
  const key = `${subject.id}/${law.id}/${seed}`
  const result = results[key]
  const pickSubject = (id: string) => {
    const next = views.find((s) => s.id === id)
    setSubjectId(id)
    setLawId(next?.laws[0]?.id ?? "")
  }
  const run = () => {
    setGuessed(guessed.includes(subject.id) ? guessed : [...guessed, subject.id])
    setResults({ ...results, [key]: runLaw(subject.id, law.id, seed) })
  }

  return (
    <div class="ftl">
      <div class="ftl-pickers">
        <div class="ftl-group" role="group" aria-label="Function">
          <span class="ftl-label">Function</span>
          <div class="ftl-buttons">
            {views.map((s) => (
              <button key={s.id} type="button" class="ftl-chip" aria-pressed={s.id === subject.id} onClick={() => pickSubject(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <code class="ftl-def">{subject.definition}</code>
        <div class="ftl-group" role="group" aria-label="Candidate law">
          <span class="ftl-label">Candidate law</span>
          <ul class="ftl-laws">
            {subject.laws.map((l) => {
              const r = results[`${subject.id}/${l.id}/${seed}`]
              return (
                <li key={l.id}>
                  <button type="button" class="ftl-law" aria-pressed={l.id === law.id} onClick={() => setLawId(l.id)}>
                    <span class="ftl-words">{l.words}</span>
                    <code>{l.code}</code>
                    {r && (
                      <span class={`stamp ${r.ok ? "stamp-good" : "stamp-bad"}`}>
                        <Icon name={r.ok ? "check" : "cross"} />
                        {r.ok ? "held" : "false"}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div class="ftl-run">
        <p class="ftl-meta">
          100 inputs: {subject.input}. Seed <code>{seed}</code>.{" "}
          <button type="button" class="btn btn-quiet ftl-seed" onClick={() => setSeed(seed + 1)}>
            <Icon name="restart" /> New seed
          </button>
        </p>
        {!result && !guessed.includes(subject.id) ? (
          <PredictButton key={subject.id} prompt={`Which of the ${subject.name} laws hold for 100 random inputs?`} label="Test it" onReveal={run} />
        ) : !result ? (
          <button type="button" class="btn btn-primary ftl-test" onClick={run}>
            <Icon name="play" /> Test it
          </button>
        ) : result.ok ? (
          <p class="ftl-out is-ok" aria-live="polite">
            <Icon name="check" /> Held for all {result.runs} inputs. That is evidence, not proof: try another seed.
          </p>
        ) : (
          <div class="ftl-out is-bad" aria-live="polite">
            <p>
              <Icon name="cross" /> False. It failed on input {result.run} of 100.
            </p>
            <dl>
              <div>
                <dt>As generated</dt>
                <dd><code>{result.original}</code></dd>
              </div>
              <div>
                <dt>Shrunk to</dt>
                <dd><code>{result.shrunk}</code> <span class="ftl-steps">after {result.steps} {result.steps === 1 ? "step" : "steps"}</span></dd>
              </div>
            </dl>
            {law.why !== undefined && <p class="ftl-why" dangerouslySetInnerHTML={{ __html: inline(law.why) }} />}
          </div>
        )}
      </div>
    </div>
  )
}
