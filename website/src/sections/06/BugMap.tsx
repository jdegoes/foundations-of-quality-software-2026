// The input space as a map of regions where bugs tend to live. Pick a region to see attacks aimed
// at it. The attacks are written for teaching, on a shop, a calendar and a file upload.
import { useState } from "preact/hooks"

export interface Region {
  readonly id: string
  readonly name: string
  readonly what: string
  readonly attacks: ReadonlyArray<string>
}

export default function BugMap({ regions }: { regions: ReadonlyArray<Region> }) {
  const [current, setCurrent] = useState(regions[0]?.id ?? "")
  const region = regions.find((r) => r.id === current)
  return (
    <div class="bm">
      <div class="bm-map" role="group" aria-label="Regions of the input space">
        {regions.map((r) => (
          <button key={r.id} type="button" class={`bm-region bm-${r.id}`} aria-pressed={r.id === current} onClick={() => setCurrent(r.id)}>
            <span class="bm-name">{r.name}</span>
            <span class="bm-what">{r.what}</span>
          </button>
        ))}
      </div>
      {region && (
        <div class="bm-detail card" aria-live="polite">
          <p class="eyebrow">Aim here: {region.name}</p>
          <ul>
            {region.attacks.map((a) => <li key={a} dangerouslySetInnerHTML={{ __html: a }} />)}
          </ul>
        </div>
      )}
    </div>
  )
}
