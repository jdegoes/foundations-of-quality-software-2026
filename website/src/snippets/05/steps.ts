// @expect default 0
// #region steps
type Step =
  | { readonly _tag: "View"; readonly item: string }
  | { readonly _tag: "Clear" }

/** Run the same steps through the real code and a model, and compare after each one. */
function play(steps: ReadonlyArray<Step>, real: Recent, model: Recent): number | undefined {
  for (const [i, step] of steps.entries()) {
    real.apply(step)
    model.apply(step)
    if (real.items().join() !== model.items().join()) return i
  }
  return undefined
}
// #endregion

interface Recent {
  apply(step: Step): void
  items(): ReadonlyArray<string>
}

// #region real
/** The real code: the three most recent distinct items, newest first. */
function realApply(items: ReadonlyArray<string>, step: Step): Array<string> {
  if (step._tag === "Clear") return []
  if (items.includes(step.item)) return [...items]
  return [step.item, ...items].slice(0, 3)
}
// #endregion

// #region model
/** The model: obviously right, too slow to ship. */
function modelApply(items: ReadonlyArray<string>, step: Step): Array<string> {
  if (step._tag === "Clear") return []
  return [step.item, ...items.filter((x) => x !== step.item)].slice(0, 3)
}
// #endregion

export { play, realApply, modelApply }
