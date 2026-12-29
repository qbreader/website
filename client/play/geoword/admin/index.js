import exportBuzzpoints from './export-buzzpoints.js';
import attachCollapseAllButton from '../attach-collapse-all-button.js';
import createCollapsibleCard from '../create-collapsible-card.js';
import createSetStatsLinks from '../create-set-stats-links.js';
import { kebabCase, titleCase } from '../../../../shared/string-utils.js';

const TOOL_ROWS = [
  [
    ['Stats', '/play/geoword/admin/stats', 'primary'],
    ['Leaderboard', '/play/geoword/admin/leaderboard', 'primary'],
    ['Team LB', '/play/geoword/results/team-leaderboard', 'primary']
  ],
  [
    ['Protests', '/play/geoword/admin/protests', 'success'],
    ['Payments', '/play/geoword/admin/manage-payments', 'success'],
    ['Packet', '/play/geoword/results/packet/', 'secondary']
  ]
];

const MORE_TOOLS = [
  ['Teams', '/play/geoword/admin/teams'],
  ['Users', '/play/geoword/admin/users'],
  ['Control Panel', '/play/geoword/admin/control-panel']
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
 * @param {string} packetName
 * @param {boolean} excluded - whether the packet is currently left out of set stats
 * @returns {HTMLDivElement} a switch that sets whether the packet counts toward set stats
 */
function createSetStatsSwitch (packetName, excluded) {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.role = 'switch';
  input.className = 'form-check-input';
  input.id = `set-stats-${kebabCase(packetName)}`;
  input.checked = !excluded;

  input.addEventListener('change', async () => {
    input.disabled = true;
    const response = await fetch('/api/geoword/admin/exclude-from-set-stats?' + new URLSearchParams({ packetName, excluded: !input.checked }), { method: 'PUT' });
    if (!response.ok) {
      input.checked = !input.checked;
      window.alert('Something went wrong. Please try again.');
    }
    input.disabled = false;
  });

  const label = document.createElement('label');
  label.className = 'form-check-label small';
  label.htmlFor = input.id;
  label.textContent = 'Counts toward set stats';

  const control = document.createElement('div');
  control.className = 'form-check form-switch mt-2';
  control.append(input, label);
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
 * @param {string} query - the packet's query string
 * @returns {HTMLDivElement} a dropdown of the less-used packet tools
 */
function createMoreDropdown (query) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-sm btn-secondary dropdown-toggle';
  button.dataset.bsToggle = 'dropdown';
  button.dataset.bsPopperConfig = JSON.stringify({ strategy: 'fixed' });
  button.setAttribute('aria-expanded', 'false');
  button.textContent = 'More';

  const menu = document.createElement('ul');
  menu.className = 'dropdown-menu';
  for (const [text, path] of MORE_TOOLS) {
    const a = document.createElement('a');
    a.className = 'dropdown-item';
    a.href = path + query;
    a.textContent = text;
    const li = document.createElement('li');
    li.appendChild(a);
    menu.appendChild(li);
  }

  const dropdown = document.createElement('div');
  dropdown.className = 'dropdown';
  dropdown.append(button, menu);
  return dropdown;
}

/**
 * @param {{ name: string, excludeFromSetStats?: boolean, test?: boolean }} packet
 * @param {boolean} isAdmin
 * @returns {HTMLDivElement} a grid column with the packet's name, visibility control, and tool links
 */
function createPacketItem ({ excludeFromSetStats, name, test }, isAdmin) {
  const title = document.createElement('h6');
  title.className = 'mb-0';
  title.textContent = titleCase(name);

  const header = document.createElement('div');
  header.className = 'd-flex justify-content-between align-items-center gap-2';
  header.append(title, createPublishControl(name, !!test));

  const query = '?' + new URLSearchParams({ packetName: name });

  const rows = TOOL_ROWS.map((tools, index) => {
    const links = tools.map(([text, path, color]) => {
      const a = document.createElement('a');
      a.className = `btn btn-sm btn-${color}`;
      a.href = path + query;
      a.textContent = text;
      return a;
    });

    if (index === TOOL_ROWS.length - 1) {
      const lastPair = document.createElement('div');
      lastPair.className = 'd-flex gap-2';
      lastPair.append(links.pop(), createMoreDropdown(query));
      links.push(lastPair);
    }

    const row = document.createElement('div');
    row.className = 'd-flex flex-wrap gap-2 mt-2';
    row.append(...links);
    return row;
  });

  const item = document.createElement('div');
  item.className = 'col border-bottom border-end p-3';
  item.append(header, ...rows);
  if (isAdmin) { item.append(createSetStatsSwitch(name, !!excludeFromSetStats)); }
  return item;
}

/**
 * A set's card is one packet wide per packet, up to the 2 packets per row that fit at lg and 3 at xxl.
 * @param {string} setName
 * @param {Array<{ name: string, test?: boolean }>} packets
 * @returns {HTMLDivElement} a grid column holding a card with the set's packets
 */
function createSetCard (setName, packets, isAdmin) {
  const setLinks = createSetStatsLinks(setName);
  setLinks.append(' | ', createExportButton(setName));

  const lgColumns = Math.min(packets.length, 2);
  const xxlColumns = Math.min(packets.length, 3);

  const grid = document.createElement('div');
  grid.className = `row row-cols-1 row-cols-lg-${lgColumns} row-cols-xxl-${xxlColumns} g-0 border-top packet-grid`;
  grid.append(...packets.map(packet => createPacketItem(packet, isAdmin)));

  const card = createCollapsibleCard(titleCase(setName), [setLinks, grid]);
  card.classList.add('packet-grid-card');

  const col = document.createElement('div');
  col.className = `col-12 col-lg-${6 * lgColumns} col-xxl-${4 * xxlColumns}`;
  col.appendChild(card);
  return col;
}

attachCollapseAllButton({ buttonId: 'collapse-all', containerId: 'set-list' });

fetch('/api/geoword/admin/packet-list')
  .then(response => response.json())
  .then(({ isAdmin, packetList }) => {
    const packetsBySet = Map.groupBy(packetList, packet => packet.set.name);
    const container = document.getElementById('set-list');
    for (const [setName, packets] of packetsBySet) {
      container.appendChild(createSetCard(setName, packets, isAdmin));
    }
  });
