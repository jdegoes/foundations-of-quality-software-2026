// "What catches what": the strip across the top of every section page. Rung 0 is a person
// reading; each later rung is one technique, and moves one class of defect onto a machine.
export interface Rung {
  /** Short label for the strip. */
  readonly label: string
  /** What it catches, and when. Shown on hover and on the opening page. */
  readonly catches: string
  /** The section that teaches it, or null for reading. */
  readonly section: string | null
}

export const rungs: ReadonlyArray<Rung> = [
  { label: "Reading", catches: "Problems a person or AI agent identifies during code review.", section: null },
  { label: "Types", catches: "Values used where their types do not belong, before execution.", section: "00" },
  { label: "Typed errors", catches: "Unhandled expected failures and handlers for errors outside the declared error type.", section: "01" },
  { label: "Lint", catches: "Code that type-checks but misuses the language or the library.", section: "02" },
  { label: "Tests", catches: "Incorrect behaviour for the inputs and expectations in your tests.", section: "03" },
  { label: "Mutants", catches: "Code mutations that the test suite fails to detect.", section: "04" },
  { label: "Properties", catches: "Violations of a stated property among generated inputs.", section: "05" },
  { label: "Attacks", catches: "Deliberately chosen inputs that expose violations of the documented rules.", section: "06" },
  { label: "Evals", catches: "Agent attempts that fail the task requirements despite appearing complete.", section: "07" },
  { label: "State machines", catches: "State transitions and operation histories that violate a model of the allowed states, written as code.", section: "08" },
  { label: "Replay", catches: "Recorded inputs that reproduce a reported failure.", section: "09" },
  { label: "Telemetry", catches: "Recorded evidence for investigating failures in a running system.", section: "10" },
]
