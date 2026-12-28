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

  const { allPacketsLink, dropdownLinks, title, tabLinks } = getHeaderLinks({ finishedPacketNames, packetList, packetName, setName, view });
  document.getElementById('results-header').replaceChildren(
    createBreadcrumb(),
    createTitleRow({ allPacketsLink, dropdownLinks, title }),
    createTabs(tabLinks)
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

function createTitleRow ({ allPacketsLink, dropdownLinks, title }) {
  const heading = document.createElement('h1');
  heading.className = 'h4 mb-0';
  heading.textContent = title;

  const packetSelect = document.createElement('select');
  packetSelect.className = 'form-select w-auto';
  packetSelect.setAttribute('aria-label', 'Packet');
  if (!dropdownLinks.some(link => link.selected)) {
    const placeholder = new window.Option('Choose a packet', '', true, true);
    placeholder.disabled = true;
    packetSelect.add(placeholder);
  }
  for (const { href, label, selected } of dropdownLinks) {
    packetSelect.add(new window.Option(label, href, selected, selected));
  }
  packetSelect.addEventListener('change', () => { window.location.href = packetSelect.value; });

  const titleRow = document.createElement('div');
  titleRow.className = 'd-flex flex-wrap align-items-center gap-3 mb-2';
  titleRow.append(heading, packetSelect);
  if (allPacketsLink) { titleRow.append(createAllPacketsLink(allPacketsLink)); }
  return titleRow;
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

function createTabs (tabLinks) {
  const tabList = document.createElement('ul');
  tabList.className = 'nav nav-pills border-bottom pb-2 mb-3';
  for (const { active, href, label } of tabLinks) {
    const link = document.createElement('a');
    link.className = active ? 'nav-link active' : 'nav-link';
    if (active) { link.setAttribute('aria-current', 'page'); }
    link.href = href;
    link.textContent = label;

    const tabItem = document.createElement('li');
    tabItem.className = 'nav-item';
    tabItem.append(link);
    tabList.append(tabItem);
  }
  return tabList;
}
