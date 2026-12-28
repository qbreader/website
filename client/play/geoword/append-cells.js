/** Adds a cell for each value. Strings are never parsed as HTML. */
export default function appendCells (row, values) {
  for (const value of values) {
    row.insertCell().append(value);
  }
}
