import { readSetStats, showSetPackets } from '../set-stats.js';
import showTeamLeaderboard from '../../team-leaderboard-tables.js';
import showResultsHeader from '../../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');

fetch('/api/geoword/set-results/team-leaderboard?' + new URLSearchParams({ setName }))
  .then(readSetStats)
  .then(data => {
    showSetPackets(data.packetNames);
    showTeamLeaderboard(data.teamLeaderboard);
  });

showResultsHeader({ setName, view: 'teams' });
