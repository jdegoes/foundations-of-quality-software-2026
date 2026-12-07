// How other languages split expected errors from defects, filtered by whether the compiler makes
// you handle the expected kind. The cells were checked against each language's documentation;
// each row links to the pages.
import { useState } from "preact/hooks"
import type { Doc } from "../../data/languages.ts"

export interface ModelRow {
  readonly id: string
  readonly language: string
  /** HTML */
  readonly expected: string
  /** HTML */
  readonly defects: string
  readonly forced: "yes" | "warns" | "no"
  /** HTML */
  readonly forcedText: string
  readonly docs: ReadonlyArray<Doc>
}

const filters = [
  { id: "all", label: "All" },
  { id: "yes", label: "Makes you handle it" },
  { id: "warns", label: "Warns" },
  { id: "no", label: "Does not" },
] as const
type Filter = (typeof filters)[number]["id"]

const forcedLabel = { yes: "Yes", warns: "Warns", no: "No" } as const

/** The rows shown before "Show all": one of each answer, and the two the section is about. */
const first = new Set(["rust", "go", "java", "swift", "typescript", "effect"])

export default function ErrorModels({ rows, sourcesHref }: { rows: ReadonlyArray<ModelRow>; sourcesHref: string }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [expanded, setExpanded] = useState(false)
  const matching = rows.filter((r) => filter === "all" || r.forced === filter)
  const shown = expanded ? matching : matching.filter((r) => first.has(r.id))
  const hidden = matching.length - shown.length
  return (
    <div class="models">
      <div class="models-filters" role="group" aria-label="Filter by whether the compiler makes you handle errors">
        {filters.map((f) => (
          <button key={f.id} type="button" class="btn btn-sm" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
            <span class="models-count">{f.id === "all" ? rows.length : rows.filter((r) => r.forced === f.id).length}</span>
          </button>
        ))}
      </div>
      <div class="models-scroll">
        <table class="models-table">
          <thead>
            <tr>
              <th scope="col">Language</th>
              <th scope="col">Expected errors</th>
              <th scope="col">Defects</th>
              <th scope="col">Does the compiler make you handle expected errors?</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} class={`models-row is-${r.id}`}>
                <th scope="row">
                  {r.language}
                  <span class="models-docs">
                    {r.docs.map((d, i) => (
                      <a key={d.href} href={d.href} title={d.label} rel="noreferrer">
                        docs{r.docs.length > 1 ? ` ${i + 1}` : ""}
                      </a>
                    ))}
                  </span>
                </th>
                <td data-label="Expected errors" dangerouslySetInnerHTML={{ __html: r.expected }} />
                <td data-label="Defects" dangerouslySetInnerHTML={{ __html: r.defects }} />
                <td data-label="Compiler makes you handle it">
                  <span class={`models-forced forced-${r.forced}`}>{forcedLabel[r.forced]}</span>
                  <span class="models-forced-text" dangerouslySetInnerHTML={{ __html: r.forcedText }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hidden > 0 && (
        <p class="models-more">
          <button type="button" class="btn btn-sm btn-quiet" onClick={() => setExpanded(true)}>Show {hidden} more</button>
        </p>
      )}
      <p class="models-note">
        Each cell was checked against the language's own documentation. The links are on <a href={sourcesHref}>the sources page</a>.
      </p>
    </div>
  )
}
