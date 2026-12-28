import attachCollapseAllButton from './attach-collapse-all-button.js';
import createCollapsibleCard from './create-collapsible-card.js';
import createSetStatsLinks from './create-set-stats-links.js';
import account from '../../scripts/accounts.js';
import { titleCase } from '../../../shared/string-utils.js';

account.getUsername().then(username => {
  if (username) {
    document.getElementById('login-warning').classList.add('d-none');
  }
});

fetch('/api/geoword/has-admin-access')
  .then(response => response.json())
  .then(data => {
    if (data.hasAdminAccess) {
      document.getElementById('admin-link-container').classList.remove('d-none');
    }
  });

/**
 * @param {{ name: string, costInCents?: number }} packet
 * @param {boolean} finished
 * @returns {{ href: string, label: 'Play' | 'Results' }} where the packet's button goes
 */
function getPacketAction ({ name, costInCents }, finished) {
  const playPage = costInCents ? 'payment' : 'division/';
  return {
    href: `./${finished ? 'results/' : playPage}?` + new URLSearchParams({ packetName: name }),
    label: finished ? 'Results' : 'Play'
  };
}

function createPacketRow (packet, finished) {
  const title = document.createElement('span');
  title.textContent = titleCase(packet.name);

  const { href, label } = getPacketAction(packet, finished);
  const link = document.createElement('a');
  link.className = finished ? 'btn btn-sm btn-success' : 'btn btn-sm btn-primary';
  link.href = href;
  link.textContent = label;
  link.setAttribute('aria-label', `${label} ${title.textContent}`);

  const row = document.createElement('li');
  row.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
  row.append(title, link);
  return row;
}

/**
 * @param {object} params
 * @param {string} params.setName
 * @param {object[]} params.packets
 * @param {Set<string>} params.finishedPackets
 * @param {boolean} params.hasRegistration
 * @param {boolean} params.onTeam
 * @returns {HTMLDivElement} a grid column holding the set's card
 */
function createSetCard ({ setName, packets, finishedPackets, hasRegistration, onTeam }) {
  const cardBody = document.createElement('ul');
  cardBody.className = 'list-group list-group-flush border-top';
  cardBody.append(...packets.map(packet => createPacketRow(packet, finishedPackets.has(packet.name))));
  const content = [createSetStatsLinks(setName), cardBody];

  if (hasRegistration) {
    const a = document.createElement('a');
    a.className = onTeam ? 'btn btn-secondary btn-sm' : 'btn btn-outline-secondary btn-sm';
    a.href = './team/?' + new URLSearchParams({ setName });
    a.textContent = onTeam ? 'Your team' : 'Create or join a team';

    const footer = document.createElement('div');
    footer.className = 'card-footer';
    footer.appendChild(a);
    content.push(footer);
  }

  const col = document.createElement('div');
  col.className = 'col';
  col.appendChild(createCollapsibleCard(titleCase(setName), content));
  return col;
}

Promise.all([
  fetch('/api/geoword/packet-list').then(response => response.json()),
  fetch('/api/geoword/set-list').then(response => response.json()),
  fetch('/api/geoword/my-teams').then(response => response.json()),
  fetch('/api/geoword/my-finished-packets').then(response => response.json())
]).then(([{ packetList }, { setList }, { setNames }, { packetNames }]) => {
  const finishedPackets = new Set(packetNames);
  const registrationSets = new Set(setList.map(set => set.name));
  const teamSets = new Set(setNames);
  const packetsBySet = Map.groupBy(packetList, packet => packet.set.name);
  document.getElementById('set-list').replaceChildren(
    ...[...packetsBySet].map(([setName, packets]) => createSetCard({ setName, packets, finishedPackets, hasRegistration: registrationSets.has(setName), onTeam: teamSets.has(setName) }))
  );
});

attachCollapseAllButton({ buttonId: 'collapse-all', containerId: 'set-list' });
