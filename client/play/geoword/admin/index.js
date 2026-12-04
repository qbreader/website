import exportBuzzpoints from './export-buzzpoints.js';
import { titleCase } from '../../../../shared/string-utils.js';

const TOOL_GROUPS = [
  {
    label: 'Results',
    color: 'primary',
    tools: [
      ['Stats', '/play/geoword/admin/stats'],
      ['Category Stats', '/play/geoword/admin/category-stats'],
      ['Leaderboard', '/play/geoword/admin/leaderboard'],
      ['Team Leaderboard', '/play/geoword/results/team-leaderboard'],
      ['Teams', '/play/geoword/admin/teams']
    ]
  },
  {
    label: 'Manage',
    color: 'success',
    tools: [
      ['Review buzzes', '/play/geoword/admin/protests'],
      ['Payments', '/play/geoword/admin/manage-payments'],
      ['Users', '/play/geoword/admin/users'],
      ['Control Panel', '/play/geoword/admin/control-panel']
    ]
  },
  {
    label: 'Questions',
    color: 'secondary',
    tools: [
      ['Packet', '/play/geoword/results/packet/']
    ]
  }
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
  button.className = 'btn btn-sm btn-outline-primary';
  button.innerHTML = '<i class="bi bi-download" aria-hidden="true"></i> Export buzzpoints';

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
 * @returns {HTMLLIElement} the packet's name, visibility control, and tool links
 */
function createPacketItem ({ name, test }) {
  const title = document.createElement('h6');
  title.className = 'mb-0';
  title.textContent = titleCase(name);

  const header = document.createElement('div');
  header.className = 'd-flex justify-content-between align-items-center gap-2';
  header.append(title, createPublishControl(name, !!test));

  const item = document.createElement('li');
  item.className = 'list-group-item';
  item.appendChild(header);

  for (const { label, color, tools } of TOOL_GROUPS) {
    const groupLabel = document.createElement('div');
    groupLabel.className = 'text-body-secondary small mt-2 mb-1';
    groupLabel.textContent = label;

    const links = document.createElement('div');
    links.className = 'd-flex flex-wrap gap-2';
    for (const [text, path] of tools) {
      const a = document.createElement('a');
      a.className = `btn btn-sm btn-${color}`;
      a.href = `${path}?packetName=${name}`;
      a.textContent = text;
      links.appendChild(a);
    }

    item.append(groupLabel, links);
  }

  return item;
}

/**
 * @param {string} setName
 * @param {Array<{ name: string, test?: boolean }>} packets
 * @returns {HTMLDivElement} a grid column holding a card with the set's packets
 */
function createSetCard (setName, packets) {
  const title = document.createElement('h5');
  title.className = 'mb-0';
  title.textContent = setName;

  const header = document.createElement('div');
  header.className = 'card-header d-flex justify-content-between align-items-center gap-2';
  header.append(title, createExportButton(setName));

  const list = document.createElement('ul');
  list.className = 'list-group list-group-flush';
  list.append(...packets.map(createPacketItem));

  const card = document.createElement('div');
  card.className = 'card h-100';
  card.append(header, list);

  const col = document.createElement('div');
  col.className = 'col';
  col.appendChild(card);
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
