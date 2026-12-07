// From examples to a law, in three steps: examples, one law with a variable, then "for all".
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"

export interface LawsProps {
  examplesHtml: string
  lawHtml: string
  propertyHtml: string
}

const STEPS = [
  { title: "Three examples", text: "Each one checks one list. Together they say nothing about the fourth." },
  { title: "One law", text: "Name the list instead of writing it out. The examples are now instances of one rule." },
  { title: "For all lists", text: "Read it as: for all xs, reversing twice gives xs back. A generator picks the xs, many times." },
] as const

export default function Laws({ examplesHtml, lawHtml, propertyHtml }: LawsProps) {
  const [step, setStep] = useState(0)
  const html = [examplesHtml, lawHtml, propertyHtml][step] ?? examplesHtml
  const current = STEPS[step] ?? STEPS[0]
  return (
    <div class="laws">
      <ol class="laws-steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" class="laws-step" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span class="laws-n">{i + 1}</span>
              {s.title}
            </button>
          </li>
        ))}
      </ol>
      <div class="laws-main">
        <div class="code laws-code">
          <div class="code-body" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
        <div class="laws-side">
          {step === 2 ? <p class="laws-big">∀ xs. reverse(reverse(xs)) = xs</p> : step === 1 ? <p class="laws-big">reverse(reverse(xs)) = xs</p> : <p class="laws-big">reverse([1, 2, 3]) = [3, 2, 1]</p>}
          <p class="laws-text">{current.text}</p>
          {step < STEPS.length - 1 && (
            <button type="button" class="btn btn-primary" onClick={() => setStep(step + 1)}>
              Next <Icon name="arrow" />
            </button>
          )}
        </div>
      </div>
      {step >= 1 && <p class="laws-margin">
        The law in step 2, <code>reverse(reverse(xs)) = xs</code>, is one of a family that comes from algebra: identity (<code>x + 0 = x</code>), inverses (<code>decode(encode(s)) = s</code>), commutativity (<code>a + b = b + a</code>) and associativity. <code>reverse</code> is an involution: a function that undoes itself. The upside-down A, ∀, is the quantifier "for all".
      </p>}
    </div>
  )
}
