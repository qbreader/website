import getHeaderLinks from './get-header-links.js';
import { escapeHTML } from '../../../../shared/string-utils.js';

/**
 * Fills `#results-header` with the set's name, a packet switcher and a tab for each view.
 * @param {object} options
 * @param {string} [options.packetName] - leave out on set-wide pages
 * @param {string} [options.setName] - only needed on set-wide pages
 * @param {'you' | 'players' | 'teams' | 'categories' | 'tossups' | 'head-to-head'} options.view
 */
export default async function showResultsHeader ({ packetName, setName, view }) {
  const [{ packetList }, { packetNames: finishedPacketNames }] = await Promise.all([
    fetch('/api/geoword/packet-list').then(response => response.json()),
    fetch('/api/geoword/my-finished-packets').then(response => response.json())
  ]);
  const { allPacketsLink, dropdownLinks, title, tabLinks } = getHeaderLinks({ finishedPacketNames, packetList, packetName, setName, view });

  const placeholder = dropdownLinks.some(link => link.selected) ? '' : '<option selected disabled>Choose a packet</option>';
  const options = dropdownLinks.map(({ href, label, selected }) =>
    `<option value="${escapeHTML(href)}" ${selected ? 'selected' : ''}>${escapeHTML(label)}</option>`);

  const allPacketsClass = allPacketsLink?.active ? 'fw-bold text-body text-decoration-none' : '';
  const allPackets = allPacketsLink
    ? `<a class="${allPacketsClass}" href="${escapeHTML(allPacketsLink.href)}" ${allPacketsLink.active ? 'aria-current="page"' : ''}>All packets</a>`
    : '';

  const tabs = tabLinks.map(({ active, href, label }) =>
    `<li class="nav-item"><a class="nav-link ${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''} href="${escapeHTML(href)}">${label}</a></li>`);

  const header = document.getElementById('results-header');
  header.innerHTML = `
    <p class="small mb-1"><a href="/play/geoword/">Geoword</a></p>
    <div class="d-flex flex-wrap align-items-center gap-3 mb-2">
      <h1 class="h4 mb-0">${escapeHTML(title)}</h1>
      <select class="form-select w-auto" aria-label="Packet">${placeholder}${options.join('')}</select>
      ${allPackets}
    </div>
    <ul class="nav nav-pills border-bottom pb-2 mb-3">${tabs.join('')}</ul>`;
  header.querySelector('select').addEventListener('change', event => { window.location.href = event.target.value; });
}
