import { readSetStats, showSetPackets } from './set-stats.js';
import showLeaderboard from '../leaderboard-tables.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');

fetch('/api/geoword/set-results/leaderboard?' + new URLSearchParams({ setName }))
  .then(readSetStats)
  .then(data => {
    showSetPackets(data.packetNames);
    showLeaderboard(data.leaderboard);
  });

showResultsHeader({ setName, view: 'players' });
