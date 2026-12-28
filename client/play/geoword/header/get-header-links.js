import { titleCase } from '../../../../shared/string-utils.js';

// Each view is at results/<page> for a packet and, with `hasSetPage`, set-results/<page> for a set
const VIEWS = [
  { view: 'you', label: 'You', page: '', hasSetPage: true },
  { view: 'players', label: 'Players', page: 'leaderboard', hasSetPage: true },
  { view: 'teams', label: 'Teams', page: 'team-leaderboard', hasSetPage: true },
  { view: 'categories', label: 'Categories', page: 'category-stats', hasSetPage: true },
  { view: 'tossups', label: 'Tossups', page: 'packet/' },
  { view: 'head-to-head', label: 'Head-to-head', page: 'head-to-head' }
];

function getPageHref (page, queryParams) {
  return `/play/geoword/${page}?` + new URLSearchParams(queryParams);
}

function getTabLinks ({ packetName, setName, view }) {
  const availableViews = packetName ? VIEWS : VIEWS.filter(({ hasSetPage }) => hasSetPage);
  const resultsFolder = packetName ? 'results' : 'set-results';
  const queryParams = packetName ? { packetName } : { setName };
  return availableViews.map(({ label, page, view: tabView }) =>
    ({ active: tabView === view, href: getPageHref(`${resultsFolder}/${page}`, queryParams), label }));
}

function getDropdownLinks ({ packetName, packetNames, view }) {
  const { page } = VIEWS.find(viewEntry => viewEntry.view === view);
  return packetNames.map(dropdownPacketName => ({
    href: getPageHref(`results/${page}`, { packetName: dropdownPacketName }),
    label: titleCase(dropdownPacketName),
    selected: dropdownPacketName === packetName
  }));
}

function getAllPacketsLink ({ packetName, setName, view }) {
  const { page, hasSetPage } = VIEWS.find(viewEntry => viewEntry.view === view);
  if (!setName || !hasSetPage) { return null; }
  return { active: !packetName, href: getPageHref(`set-results/${page}`, { setName }) };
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
  // Unpublished packets aren't in packetList; only admins and special users can view them
  const currentSetName = setName ?? packetList.find(packet => packet.name === packetName)?.set.name;
  const switchablePacketNames = packetList
    .filter(packet => packet.set.name === currentSetName)
    .map(packet => packet.name)
    .filter(setPacketName => setPacketName === packetName || finishedPacketNames.includes(setPacketName));
  if (packetName && !switchablePacketNames.includes(packetName)) { switchablePacketNames.push(packetName); }

  return {
    allPacketsLink: getAllPacketsLink({ packetName, setName: currentSetName, view }),
    dropdownLinks: getDropdownLinks({ packetName, packetNames: switchablePacketNames, view }),
    title: titleCase(currentSetName ?? packetName),
    tabLinks: getTabLinks({ packetName, setName: currentSetName, view })
  };
}
