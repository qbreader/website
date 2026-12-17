import sortTable from '../../scripts/utilities/tables.js';

/**
 * Creates a table whose column headers sort it when clicked.
 * @param {Object<string, boolean>} options.columns - header label -> whether the column sorts as numbers
 * @param {number} [options.headerRows] - rows at the top that stay put when sorting
 */
export default function createSortableTable ({ className, columns, headerRows = 1, id }) {
  const table = document.createElement('table');
  table.className = className;
  table.id = id;
  const headRow = table.createTHead().insertRow();
  for (const [index, [label, isNumeric]] of Object.entries(columns).entries()) {
    const cell = document.createElement('th');
    cell.textContent = label;
    cell.scope = 'col';
    cell.className = 'text-nowrap';
    cell.addEventListener('click', () => sortTable(index, isNumeric, id, headerRows, 0));
    headRow.appendChild(cell);
  }
  return table;
}
