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

/**
 * The views of the current packet, or of the whole set if there is no `packetName`.
 * @returns {Array<{ active: boolean, href: string, label: string }>}
 */
export function getViewLinks ({ packetName, setName, view }) {
  const available = packetName ? VIEWS : VIEWS.filter(({ setPage }) => setPage);
  return available.map(({ label, packetPage, setPage, view: otherView }) => ({
    active: otherView === view,
    href: packetName ? getPacketHref(packetPage, packetName) : getSetHref(setPage, setName),
    label
  }));
}

/**
 * The current view for each packet, and for the whole set if the view has a set-wide page.
 * @returns {Array<{ href: string, label: string, selected: boolean }>}
 */
export function getScopeLinks ({ packetName, packetNames, setName, view }) {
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
