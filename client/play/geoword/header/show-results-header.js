import getHeaderLinks from './get-header-links.js';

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

  const { allPacketsLink, packetLinks, title, viewLinks } = getHeaderLinks({ finishedPacketNames, packetList, packetName, setName, view });
  document.getElementById('results-header').replaceChildren(
    createBreadcrumb(),
    createTitleRow({ allPacketsLink, packetLinks, title }),
    createViewTabs(viewLinks)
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

function createTitleRow ({ allPacketsLink, packetLinks, title }) {
  const heading = document.createElement('h1');
  heading.className = 'h4 mb-0';
  heading.textContent = title;

  const select = document.createElement('select');
  select.className = 'form-select w-auto';
  select.setAttribute('aria-label', 'Packet');
  if (!packetLinks.some(link => link.selected)) {
    const placeholder = new window.Option('Choose a packet', '', true, true);
    placeholder.disabled = true;
    select.add(placeholder);
  }
  for (const { href, label, selected } of packetLinks) {
    select.add(new window.Option(label, href, selected, selected));
  }
  select.addEventListener('change', () => { window.location.href = select.value; });

  const row = document.createElement('div');
  row.className = 'd-flex flex-wrap align-items-center gap-3 mb-2';
  row.append(heading, select);
  if (allPacketsLink) { row.append(createAllPacketsLink(allPacketsLink)); }
  return row;
}

function createAllPacketsLink ({ active, href }) {
  const link = document.createElement('a');
  if (active) {
    link.className = 'fw-bold text-body text-decoration-none';
    link.setAttribute('aria-current', 'page');
  }
  link.href = href;
  link.textContent = 'All packets';
  return link;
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
