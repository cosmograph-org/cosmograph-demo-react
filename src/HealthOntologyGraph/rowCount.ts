export function rowCount(table: unknown): number {
  if (!table || typeof table !== 'object') return 0
  if ('numRows' in table && typeof table.numRows === 'number') return table.numRows
  if ('length' in table && typeof table.length === 'number') return table.length
  return 0
}
