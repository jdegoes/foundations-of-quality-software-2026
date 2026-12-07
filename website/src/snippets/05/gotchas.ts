// @expect default 0
declare const xs: Array<number>
declare const total: (xs: ReadonlyArray<number>) => number
declare const isOpen: (shopHours: { opens: number; closes: number }) => boolean
declare const isOpenAt: (shopHours: { opens: number; closes: number }, now: Date) => boolean
declare const hours: { opens: number; closes: number }
declare const now: Date

export const restated = [
  // #region restated
  // The same code twice. If total is wrong, so is this.
  total(xs) === xs.reduce((sum, x) => sum + x, 0),
  // #endregion
  // #region flaky
  // Passes or fails depending on the time of day you run it.
  isOpen(hours),
  // #endregion
  // #region steady
  // Pass the time in, and generate it like any other input.
  isOpenAt(hours, now),
  // #endregion
]
