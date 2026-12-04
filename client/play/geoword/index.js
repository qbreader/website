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
 * @param {object} params
 * @param {string} params.setName
 * @param {object[]} params.packets
 * @param {boolean} params.hasRegistration
 * @param {boolean} params.onTeam
 * @returns {HTMLDivElement} a grid column holding the set's card
 */
function createSetCard ({ setName, packets, hasRegistration, onTeam }) {
  const buttons = document.createElement('div');
  buttons.className = 'd-flex flex-wrap gap-2';
  for (const packet of packets) {
    const a = document.createElement('a');
    a.className = 'btn btn-sm btn-primary';
    a.href = './' + (packet.costInCents ? 'payment' : 'division/') + '?packetName=' + packet.name;
    a.textContent = titleCase(packet.name);
    buttons.appendChild(a);
  }

  const cardBody = document.createElement('div');
  cardBody.className = 'card-body border-top';
  cardBody.appendChild(buttons);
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
  fetch('/api/geoword/my-teams').then(response => response.json())
]).then(([{ packetList }, { setList }, { setNames }]) => {
  const registrationSets = new Set(setList.map(set => set.name));
  const teamSets = new Set(setNames);
  const packetsBySet = Map.groupBy(packetList, packet => packet.set?.name ?? 'other');
  document.getElementById('set-list').replaceChildren(
    ...[...packetsBySet].map(([setName, packets]) => createSetCard({ setName, packets, hasRegistration: registrationSets.has(setName), onTeam: teamSets.has(setName) }))
  );
});

attachCollapseAllButton({ buttonId: 'collapse-all', containerId: 'set-list' });
