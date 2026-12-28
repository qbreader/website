import { titleCase } from '../../../../shared/string-utils.js';

// Each view is at results/<page> for a packet and, with `hasSetPage`, set-results/<page> for a set
const VIEWS = [
  { view: 'you', label: 'You', page: '' },
  { view: 'players', label: 'Players', page: 'leaderboard', hasSetPage: true },
  { view: 'teams', label: 'Teams', page: 'team-leaderboard', hasSetPage: true },
  { view: 'categories', label: 'Categories', page: 'category-stats', hasSetPage: true },
  { view: 'tossups', label: 'Tossups', page: 'packet/' },
  { view: 'head-to-head', label: 'Head-to-head', page: 'head-to-head' }
];

function getPageHref (page, params) {
  return `/play/geoword/${page}?` + new URLSearchParams(params);
}

/** The views of the current packet, or of the whole set if there is no `packetName`. */
function getViewLinks ({ packetName, setName, view }) {
  const available = packetName ? VIEWS : VIEWS.filter(({ hasSetPage }) => hasSetPage);
  const folder = packetName ? 'results' : 'set-results';
  const params = packetName ? { packetName } : { setName };
  return available.map(({ label, page, view: otherView }) =>
    ({ active: otherView === view, href: getPageHref(`${folder}/${page}`, params), label }));
}

/** The current view for each packet, and for the whole set if the view has a set-wide page. */
function getScopeLinks ({ packetName, packetNames, setName, view }) {
  const { page, hasSetPage } = VIEWS.find(other => other.view === view);
  const links = packetNames.map(name => ({
    href: getPageHref(`results/${page}`, { packetName: name }),
    label: titleCase(name),
    selected: name === packetName
  }));

  if (setName && hasSetPage) {
    links.unshift({ href: getPageHref(`set-results/${page}`, { setName }), label: 'All packets', selected: !packetName });
  }
  return links;
}

/**
 * The switcher offers the set's finished packets, plus the current one.
 * @param {object} options
 * @param {string[]} options.finishedPacketNames
 * @param {Array<{ name: string, set: { name: string } }>} options.packetList
 * @param {string} [options.packetName] - leave out on set-wide pages
 * @param {string} [options.setName] - only needed on set-wide pages
 * @param {string} options.view
 */
export default function getHeaderLinks ({ finishedPacketNames, packetList, packetName, setName, view }) {
  // Hidden packets aren't listed, so their set is unknown
  const currentSetName = setName ?? packetList.find(packet => packet.name === packetName)?.set.name;
  const packetNames = packetList
    .filter(packet => packet.set.name === currentSetName)
    .map(packet => packet.name)
    .filter(name => name === packetName || finishedPacketNames.includes(name));
  if (packetName && !packetNames.includes(packetName)) { packetNames.push(packetName); }

  return {
    scopeLinks: getScopeLinks({ packetName, packetNames, setName: currentSetName, view }),
    title: titleCase(currentSetName ?? packetName),
    viewLinks: getViewLinks({ packetName, setName: currentSetName, view })
  };
}
