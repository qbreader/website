import sortTable from '../../scripts/utilities/tables.js';

/**
 * Creates a table whose column headers sort it when clicked.
 * @param {Object} options
 * @param {string} options.className
 * @param {number} [options.headerRows] - rows at the top of the table that stay put when sorting
 * @param {string} options.id
 * @param {string[]} options.labels - each column's header
 * @param {boolean[]} options.numeric - whether each column sorts as numbers
 * @returns {HTMLTableElement} the table, with its header row
 */
export default function createSortableTable ({ className, headerRows = 1, id, labels, numeric }) {
  const table = document.createElement('table');
  table.className = className;
  table.id = id;
  const headRow = table.createTHead().insertRow();
  for (const index in labels) {
    const cell = document.createElement('th');
    cell.textContent = labels[index];
    cell.scope = 'col';
    cell.className = 'text-nowrap';
    cell.addEventListener('click', () => sortTable(index, numeric[index], id, headerRows, 0));
    headRow.appendChild(cell);
  }
  return table;
}
