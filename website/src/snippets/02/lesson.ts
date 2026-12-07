// @variant lint: lint typescript/no-misused-promises
// @expect lint 1
interface Row { readonly id: string }
declare function insert(row: Row): Promise<void>

export function importRows(rows: ReadonlyArray<Row>): void {
  rows.forEach(async (row) => {
    await insert(row)
  })
}
