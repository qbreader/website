import { getScopeLinks, getViewLinks } from './get-header-links.js';
import { titleCase } from '../../../../shared/string-utils.js';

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

  // Hidden packets aren't listed, so their set is unknown
  const currentSetName = setName ?? packetList.find(packet => packet.name === packetName)?.set.name;
  const packetNames = packetList
    .filter(packet => packet.set.name === currentSetName)
    .map(packet => packet.name)
    .filter(name => name === packetName || finishedPacketNames.includes(name));
  if (packetName && !packetNames.includes(packetName)) { packetNames.push(packetName); }

  const links = { packetName, setName: currentSetName, view };
  document.getElementById('results-header').replaceChildren(
    createBreadcrumb(),
    createTitleRow(currentSetName ?? packetName, getScopeLinks({ ...links, packetNames })),
    createViewTabs(getViewLinks(links))
  );
}

function createBreadcrumb () {
  const link = document.createElement('a');
  link.href = '/play/geoword/';
  link.textContent = 'Geoword';

  const breadcrumb = document.createElement('p');
  breadcrumb.className = 'small mb-1';
  breadcrumb.append(link);
  return breadcrumb;
}

function createTitleRow (title, scopeLinks) {
  const heading = document.createElement('h1');
  heading.className = 'h4 mb-0';
  heading.textContent = titleCase(title);

  const select = document.createElement('select');
  select.className = 'form-select w-auto';
  select.setAttribute('aria-label', 'Packet');
  for (const { href, label, selected } of scopeLinks) {
    select.add(new window.Option(label, href, selected, selected));
  }
  select.addEventListener('change', () => { window.location.href = select.value; });

  const row = document.createElement('div');
  row.className = 'd-flex flex-wrap align-items-center gap-3 mb-2';
  row.append(heading, select);
  return row;
}

function createViewTabs (viewLinks) {
  const list = document.createElement('ul');
  list.className = 'nav nav-pills border-bottom pb-2 mb-3';
  for (const { active, href, label } of viewLinks) {
    const link = document.createElement('a');
    link.className = active ? 'nav-link active' : 'nav-link';
    if (active) { link.setAttribute('aria-current', 'page'); }
    link.href = href;
    link.textContent = label;

    const item = document.createElement('li');
    item.className = 'nav-item';
    item.append(link);
    list.append(item);
  }
  return list;
}
