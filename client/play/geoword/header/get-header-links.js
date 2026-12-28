import { titleCase } from '../../../../shared/string-utils.js';

const VIEWS = [
  { view: 'you', label: 'You', packetPage: 'results/' },
  { view: 'players', label: 'Players', packetPage: 'results/leaderboard', setPage: 'set-results/leaderboard' },
  { view: 'teams', label: 'Teams', packetPage: 'results/team-leaderboard', setPage: 'set-results/team-leaderboard' },
  { view: 'categories', label: 'Categories', packetPage: 'results/category-stats', setPage: 'set-results/category-stats' },
  { view: 'tossups', label: 'Tossups', packetPage: 'results/packet/' },
  { view: 'head-to-head', label: 'Head-to-head', packetPage: 'results/compare' }
];

function getPacketHref (page, packetName) {
  return `/play/geoword/${page}?` + new URLSearchParams({ packetName });
}

function getSetHref (page, setName) {
  return `/play/geoword/${page}?` + new URLSearchParams({ setName });
}

/** The views of the current packet, or of the whole set if there is no `packetName`. */
function getViewLinks ({ packetName, setName, view }) {
  const available = packetName ? VIEWS : VIEWS.filter(({ setPage }) => setPage);
  return available.map(({ label, packetPage, setPage, view: otherView }) => ({
    active: otherView === view,
    href: packetName ? getPacketHref(packetPage, packetName) : getSetHref(setPage, setName),
    label
  }));
}

/** The current view for each packet, and for the whole set if the view has a set-wide page. */
function getScopeLinks ({ packetName, packetNames, setName, view }) {
  const { packetPage, setPage } = VIEWS.find(other => other.view === view);
  const links = packetNames.map(name => ({
    href: getPacketHref(packetPage, name),
    label: titleCase(name),
    selected: name === packetName
  }));

  if (setName && setPage) {
    links.unshift({ href: getSetHref(setPage, setName), label: 'All packets', selected: !packetName });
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
