import exportBuzzpoints from './export-buzzpoints.js';
import attachCollapseAllButton from '../attach-collapse-all-button.js';
import createCollapsibleCard from '../create-collapsible-card.js';
import createSetStatsLinks from '../create-set-stats-links.js';
import { titleCase } from '../../../../shared/string-utils.js';

const TOOL_ROWS = [
  [
    ['Stats', '/play/geoword/admin/stats', 'primary'],
    ['Category Stats', '/play/geoword/admin/category-stats', 'primary'],
    ['Leaderboard', '/play/geoword/admin/leaderboard', 'primary'],
    ['Team LB', '/play/geoword/results/team-leaderboard', 'primary']
  ],
  [
    ['Protests', '/play/geoword/admin/protests', 'success'],
    ['Payments', '/play/geoword/admin/manage-payments', 'success'],
    ['Packet', '/play/geoword/results/packet/', 'secondary']
  ]
];

const SET_LAYOUTS = [
  { col: 'col-12 col-lg-6 col-xxl-4', grid: 'row-cols-1' },
  { col: 'col-12 col-xxl-8', grid: 'row-cols-1 row-cols-lg-2' },
  { col: 'col-12', grid: 'row-cols-1 row-cols-lg-2 row-cols-xxl-3' }
];

const MORE_TOOL_GROUPS = [
  [
    ['Teams', '/play/geoword/admin/teams']
  ],
  [
    ['Users', '/play/geoword/admin/users'],
    ['Control Panel', '/play/geoword/admin/control-panel']
  ]
];

/**
 * @param {string} packetName
 * @param {boolean} hidden - whether the packet is currently hidden from players
 * @returns {HTMLDivElement} a status badge and a button that publishes or unpublishes the packet
 */
function createPublishControl (packetName, hidden) {
  const status = document.createElement('span');
  const button = document.createElement('button');
  button.type = 'button';

  function render () {
    status.className = `badge ${hidden ? 'text-bg-secondary' : 'text-bg-success'}`;
    status.textContent = hidden ? 'Hidden' : 'Published';
    button.className = `btn btn-sm ${hidden ? 'btn-success' : 'btn-warning'}`;
    button.textContent = hidden ? 'Publish' : 'Unpublish';
  }

  button.addEventListener('click', async () => {
    if (!hidden && !window.confirm(`Hide ${titleCase(packetName)} from players?`)) { return; }

    const response = await fetch('/api/geoword/admin/published?' + new URLSearchParams({ packetName, published: hidden }), { method: 'PUT' });
    if (response.ok) {
      hidden = !hidden;
      render();
    } else {
      window.alert('Something went wrong. Please try again.');
    }
  });

  render();

  const control = document.createElement('div');
  control.className = 'd-flex align-items-center gap-2';
  control.append(status, button);
  return control;
}

/**
 * @param {string} setName
 * @returns {HTMLButtonElement} a button that downloads the set's buzzpoints
 */
function createExportButton (setName) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-link btn-sm p-0 align-baseline';
  button.textContent = 'Get buzzpoints';

  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      if (!await exportBuzzpoints(setName)) { window.alert(`${setName} has no buzzes yet.`); }
    } catch (error) {
      console.error(error);
      window.alert('Something went wrong. Please try again.');
    }
    button.disabled = false;
  });

  return button;
}

/**
 * @param {{ name: string, test?: boolean }} packet
 * @returns {HTMLDivElement} a grid column with the packet's name, visibility control, and tool links
 */
function createPacketItem ({ name, test }) {
  const title = document.createElement('h6');
  title.className = 'mb-0';
  title.textContent = titleCase(name);

  const header = document.createElement('div');
  header.className = 'd-flex justify-content-between align-items-center gap-2';
  header.append(title, createPublishControl(name, !!test));

  const item = document.createElement('div');
  item.className = 'col border-bottom border-end p-3';
  item.appendChild(header);

  const query = '?' + new URLSearchParams({ packetName: name });

  const rows = TOOL_ROWS.map(tools => {
    const row = document.createElement('div');
    row.className = 'd-flex flex-wrap gap-2 mt-2';
    for (const [text, path, color] of tools) {
      const a = document.createElement('a');
      a.className = `btn btn-sm btn-${color}`;
      a.href = path + query;
      a.textContent = text;
      row.appendChild(a);
    }
    return row;
  });
  const lastRow = rows.at(-1);

  const moreButton = document.createElement('button');
  moreButton.type = 'button';
  moreButton.className = 'btn btn-sm btn-secondary dropdown-toggle';
  moreButton.dataset.bsToggle = 'dropdown';
  moreButton.dataset.bsPopperConfig = JSON.stringify({ strategy: 'fixed' });
  moreButton.setAttribute('aria-expanded', 'false');
  moreButton.textContent = 'More';

  const menu = document.createElement('ul');
  menu.className = 'dropdown-menu';
  MORE_TOOL_GROUPS.forEach((tools, index) => {
    if (index > 0) { menu.insertAdjacentHTML('beforeend', '<li><hr class="dropdown-divider"></li>'); }
    for (const [text, path] of tools) {
      const a = document.createElement('a');
      a.className = 'dropdown-item';
      a.href = path + query;
      a.textContent = text;
      const li = document.createElement('li');
      li.appendChild(a);
      menu.appendChild(li);
    }
  });

  const dropdown = document.createElement('div');
  dropdown.className = 'dropdown';
  dropdown.append(moreButton, menu);
  const lastPair = document.createElement('div');
  lastPair.className = 'd-flex gap-2';
  lastPair.append(lastRow.lastElementChild, dropdown);
  lastRow.appendChild(lastPair);

  item.append(...rows);
  return item;
}

/**
 * @param {string} setName
 * @param {Array<{ name: string, test?: boolean }>} packets
 * @returns {HTMLDivElement} a grid column holding a card with the set's packets
 */
function createSetCard (setName, packets) {
  const setLinks = createSetStatsLinks(setName);
  setLinks.append(' | ', createExportButton(setName));

  const layout = SET_LAYOUTS[Math.min(packets.length, SET_LAYOUTS.length) - 1];

  const grid = document.createElement('div');
  grid.className = `row ${layout.grid} g-0 border-top`;
  grid.style.margin = '0 -1px -1px 0';
  grid.append(...packets.map(createPacketItem));

  const col = createCollapsibleCard(setName, [setLinks, grid]);
  col.className = layout.col;
  const card = col.querySelector('.card');
  card.classList.add('overflow-hidden');
  card.style.setProperty('--bs-border-color', 'var(--bs-border-color-translucent)');
  return col;
}

fetch('/api/geoword/admin/packet-list')
  .then(response => response.json())
  .then(({ packetList }) => {
    const packetsBySet = Map.groupBy(packetList, packet => packet.set.name);
    const container = document.getElementById('set-list');
    for (const [setName, packets] of packetsBySet) {
      container.appendChild(createSetCard(setName, packets));
    }
  });

attachCollapseAllButton({ button: document.getElementById('collapse-all'), container: document.getElementById('set-list') });
