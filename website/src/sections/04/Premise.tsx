// Where the idea comes from, in three steps: the competent programmer hypothesis, the coupling
// effect, and the limit Just et al. measured. The last step asks for a guess before it shows the
// share of real faults no mutant stands in for. The figures are passed in from trials.ts.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"

export interface PremiseProps {
  /** Just et al.: real faults studied, and the shares coupled, needing a new operator, and not coupled. */
  faults: number
  coupledPct: number
  newOperatorPct: number
  uncoupledPct: number
  sourceHref: string
  sourceLabel: string
}

const STEPS = ["Small changes", "Combined faults", "Limits of mutation testing"] as const

function Near() {
  return (
    <svg class="illo pm-svg" viewBox="0 0 360 200" role="img" aria-label="Programs drawn as points. The correct program and the buggy one differ by one symbol of source code, close together.">
      <rect class="illo-thin" x="10" y="10" width="340" height="180" rx="10" />
      <text class="pm-label" x="24" y="34">All programs</text>
      <circle class="illo-thin" cx="90" cy="140" r="4" />
      <circle class="illo-thin" cx="300" cy="60" r="4" />
      <circle class="illo-thin" cx="270" cy="160" r="4" />
      <circle class="illo-thin" cx="60" cy="70" r="4" />
      <circle class="illo-fill" cx="180" cy="100" r="7" />
      <circle class="illo-line" cx="212" cy="112" r="7" />
      <path class="illo-ripple" d="M187 103 L205 109" />
      <text class="pm-label" x="140" y="82">correct</text>
      <text class="pm-label" x="196" y="140">yours: one symbol off</text>
    </svg>
  )
}

function Stack() {
  return (
    <svg class="illo pm-svg" viewBox="0 0 360 200" role="img" aria-label="A larger bug drawn as three small changes in a row. The coupling hypothesis relates detection of individual changes to detection of their combination.">
      <circle class="illo-fill" cx="50" cy="150" r="7" />
      <path class="illo-line" d="M58 146 L120 120" />
      <circle class="illo-line" cx="128" cy="116" r="6" />
      <path class="illo-line" d="M135 112 L200 90" />
      <circle class="illo-line" cx="208" cy="86" r="6" />
      <path class="illo-line" d="M215 82 L282 56" />
      <circle class="illo-line" cx="290" cy="52" r="7" />
      <path class="illo-ripple" d="M58 156 C150 170 260 120 288 62" />
      <text class="pm-label" x="30" y="180">correct</text>
      <text class="pm-label" x="88" y="104">change 1</text>
      <text class="pm-label" x="170" y="72">change 2</text>
      <text class="pm-label" x="250" y="34">a larger bug</text>
    </svg>
  )
}

export default function Premise({ faults, coupledPct, newOperatorPct, uncoupledPct, sourceHref, sourceLabel }: PremiseProps) {
  const [step, setStep] = useState(0)
  const [shown, setShown] = useState(false)
  return (
    <div class="pm">
      <ol class="pm-steps" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" class="cg-tab" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span class="cg-n">{i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      <div class="pm-body card">
        {step === 0 && (
          <div class="pm-pair">
            <Near />
            <div>
              <p class="pm-name">The competent programmer hypothesis</p>
              <p>This hypothesis treats a programmer's implementation as close to a correct one. Small errors, such as an incorrect operator or boundary, motivate the small changes made by mutation operators. In the diagram, "one symbol off" means one operator or boundary of the source code changed.</p>
            </div>
          </div>
        )}
        {step === 1 && (
          <div class="pm-pair">
            <Stack />
            <div>
              <p class="pm-name">The coupling effect, a hypothesis</p>
              <p>The coupling hypothesis proposes that tests detecting simple faults will often also detect combinations of those faults. This motivates testing small mutations, but does not guarantee that every larger bug will be detected.</p>
            </div>
          </div>
        )}
        {step === 2 && (
          <div class="pm-limit">
            <p>
              Just and colleagues took {faults} real faults from five open-source Java projects. For each one, they asked whether the test that reveals it also kills a mutant the other tests miss. If it does, the fault is <strong>coupled</strong> to that mutant: a suite that kills the mutant would also catch the fault.
            </p>
            <p>
              They sorted the faults three ways. Some were coupled to the usual mutants: the kinds the mutation tools of the time already made, such as a changed operator or a removed statement. Some were coupled only to a new or stronger kind of mutant: a faulty change that none of the existing operators produced. The rest were coupled to no mutant at all.
            </p>
            {!shown ? (
              <PredictButton prompt={`What share of the ${faults} real faults was coupled to no mutant at all?`} label="Show the split" onReveal={() => setShown(true)} />
            ) : (
              <div class="pm-split" aria-live="polite">
                <p>
                  <strong>{uncoupledPct}%: about {Math.round((faults * uncoupledPct) / 100)} of the {faults} real faults were coupled to no mutant</strong>, so a suite that killed every mutant could still miss them. Another {newOperatorPct}% were coupled only to a new or stronger kind of mutant, and {coupledPct}% to the usual mutants.
                </p>
                <div class="pm-bar" role="img" aria-label={`${coupledPct}% coupled to mutants, ${newOperatorPct}% would need a new kind of mutant, ${uncoupledPct}% coupled to none`}>
                  <span class="pm-seg pm-seg-a" style={{ width: `${coupledPct}%` }}>{coupledPct}%</span>
                  <span class="pm-seg pm-seg-b" style={{ width: `${newOperatorPct}%` }}>{newOperatorPct}%</span>
                  <span class="pm-seg pm-seg-c" style={{ width: `${uncoupledPct}%` }}>{uncoupledPct}%</span>
                </div>
                <ul class="pm-key">
                  <li><i class="pm-seg-a" /> coupled to the usual mutants</li>
                  <li><i class="pm-seg-b" /> would need a new or stronger kind of mutant</li>
                  <li><i class="pm-seg-c" /> coupled to no mutant</li>
                </ul>
                <p class="pm-src">
                  Cited, not measured here: <a href={sourceHref}>{sourceLabel}</a>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      <div class="code-controls">
        {step < STEPS.length - 1 ? (
          <button type="button" class="btn btn-primary" onClick={() => setStep(step + 1)}>
            Next step <Icon name="arrow" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
