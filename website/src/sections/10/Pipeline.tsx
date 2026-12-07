// Where spans go after the code records them. Switching between the exercise's file and a
// production backend changes only the exporter and what sits after it.
import { useState } from "preact/hooks"

type Mode = "file" | "production"

interface Stage {
  readonly name: string
  readonly does: string
  readonly changes: boolean
}

const stages: Record<Mode, ReadonlyArray<Stage>> = {
  file: [
    { name: "Your code", does: "Opens spans and sets attributes.", changes: false },
    { name: "SDK", does: "Software development kit: the library that times spans. Effect's tracer, or the OpenTelemetry SDK. Times each span and hands it on when it ends.", changes: false },
    { name: "Span writer", does: "A span class that writes one JSON line when each span ends. It stands in for an exporter, the part that sends finished spans somewhere.", changes: true },
    { name: "telemetry.jsonl", does: "A file next to the program.", changes: true },
    { name: "pnpm traces", does: "A command in this section's exercise. Reads the file, groups the spans by trace, prints a tree.", changes: true },
  ],
  production: [
    { name: "Your code", does: "Opens spans and sets attributes.", changes: false },
    { name: "SDK", does: "Effect's tracer, or the OpenTelemetry SDK. Times each span and hands it on when it ends.", changes: false },
    { name: "OTLP exporter", does: "Sends batches of spans over the network in OpenTelemetry's protocol.", changes: true },
    { name: "Collector", does: "Receives, samples, drops secrets, forwards.", changes: true },
    { name: "Backend", does: "Stores spans and answers queries: Jaeger, Tempo, Honeycomb and others.", changes: true },
  ],
}

export default function Pipeline() {
  const [mode, setMode] = useState<Mode>("file")
  return (
    <div class="pipe">
      <div class="pipe-switch" role="group" aria-label="Where the spans go">
        <button type="button" class="btn" aria-pressed={mode === "file"} onClick={() => setMode("file")}>To a file, as in the exercise</button>
        <button type="button" class="btn" aria-pressed={mode === "production"} onClick={() => setMode("production")}>To a backend, as in production</button>
      </div>
      <ol class="pipe-row">
        {stages[mode].map((s, i) => (
          <li key={`${mode}-${s.name}`} class={`pipe-stage card ${s.changes ? "is-swapped" : "is-same"}`}>
            <span class="pipe-n" aria-hidden="true">{i + 1}</span>
            <p class="pipe-name">{s.name}</p>
            <p class="pipe-does">{s.does}</p>
            <p class="pipe-tag">{s.changes ? "swapped" : "unchanged"}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
