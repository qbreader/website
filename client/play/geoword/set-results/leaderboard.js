import { readSetStats, showSetPackets } from './set-stats.js';
import showLeaderboard from '../leaderboard-tables.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');

Promise.all([
  fetch('/api/geoword/set-results/leaderboard?' + new URLSearchParams({ setName })).then(readSetStats),
  fetch('/api/geoword/set-results/category-stats?' + new URLSearchParams({ setName })).then(readSetStats)
]).then(([{ leaderboard, packetNames }, { leaderboards, username }]) => {
  showSetPackets(packetNames);
  showLeaderboard({ categoryLeaderboards: leaderboards, leaderboard, viewerUsername: username });
});

showResultsHeader({ setName, view: 'players' });
