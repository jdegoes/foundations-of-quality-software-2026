// Two agents in separate sessions, stepped one turn at a time. The attacker may add tests and may
// not edit the source; the defender may edit the source and may not delete tests. A held-out set,
// which neither sees, gives the verdict. A diagram, not a run.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"

interface Turn {
  readonly who: "attacker" | "defender" | "verdict"
  readonly text: string
}

const TURNS: ReadonlyArray<Turn> = [
  { who: "attacker", text: "Writes tests that fail on the code as it is. A test that passes is thrown out." },
  { who: "defender", text: "Changes the source until every test passes. It cannot delete or edit a test." },
  { who: "attacker", text: "Attacks the repaired code with new tests. Anything that fails is a new finding." },
  { who: "defender", text: "Repairs again." },
  { who: "attacker", text: "Finds nothing new that fails. The rounds stop." },
  { who: "verdict", text: "Held-out attacks, which neither agent has seen, run against the final code." },
]

const ROLE = {
  attacker: { name: "Attacker", may: "may add tests", mayNot: "may not edit the source" },
  defender: { name: "Defender", may: "may edit the source", mayNot: "may not delete or edit tests" },
} as const

export default function AttackerDefender() {
  const [step, setStep] = useState(0)
  const turn = TURNS[step]
  return (
    <div class="ad">
      <div class="ad-lanes">
        {(["attacker", "defender"] as const).map((who) => (
          <div key={who} class={`ad-lane card ${turn?.who === who ? "is-active" : ""}`}>
            <p class="ad-name">{ROLE[who].name}</p>
            <p class="ad-rule"><Icon name="check" /> {ROLE[who].may}</p>
            <p class="ad-rule ad-not"><Icon name="cross" /> {ROLE[who].mayNot}</p>
            <ol class="ad-turns">
              {TURNS.map((t, i) => (t.who === who && i <= step ? <li key={i}><span class="ad-n">{i + 1}</span>{t.text}</li> : null))}
            </ol>
          </div>
        ))}
      </div>
      <div class={`ad-verdict ${turn?.who === "verdict" ? "is-active" : ""}`}>
        <span class="ad-name">Held-out attacks</span>
        <span>{step === TURNS.length - 1 ? TURNS[step]?.text : "Kept away from both agents until the end."}</span>
      </div>
      <div class="code-controls">
        <button type="button" class="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" class="btn btn-primary" disabled={step === TURNS.length - 1} onClick={() => setStep(step + 1)}>
          Next turn <Icon name="arrow" />
        </button>
        <span class="ad-count">Turn {step + 1} of {TURNS.length}</span>
      </div>
    </div>
  )
}
