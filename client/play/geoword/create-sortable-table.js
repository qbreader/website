import sortTable from '../../scripts/utilities/tables.js';

/**
 * Creates a table whose column headers sort it when clicked.
 * @param {Object} options
 * @param {string} options.className
 * @param {Object<string, boolean>} options.columns - each column's header -> whether it sorts as numbers
 * @param {number} [options.headerRows] - rows at the top of the table that stay put when sorting
 * @param {string} options.id
 * @returns {HTMLTableElement} the table, with its header row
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
