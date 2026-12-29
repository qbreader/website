import { attachTableEventListeners } from '../../scripts/utilities/tables.js';

/**
 * Adds a table to `parent` whose column headers sort it when clicked.
 * @param {Object<string, boolean>} options.columns - header label -> whether the column sorts as numbers
 * @param {number} [options.headerRows] - rows at the top that stay put when sorting
 */
export default function createSortableTable ({ className, columns, headerRows = 1, id, parent }) {
  const table = document.createElement('table');
  table.className = className;
  table.id = id;
  const headRow = table.createTHead().insertRow();
  const labels = Object.keys(columns);
  for (const index in labels) {
    const cell = document.createElement('th');
    cell.textContent = labels[index];
    cell.scope = 'col';
    cell.className = 'clickable text-nowrap';
    cell.ariaSort = 'none';
    const indicator = document.createElement('span');
    indicator.className = 'sort-indicator';
    cell.append(' ', indicator);
    headRow.appendChild(cell);
  }
  parent.appendChild(table);
  attachTableEventListeners({ tableId: id, isNumericColumn: Object.values(columns), headers: headerRows, footers: 0 });
  return table;
}
