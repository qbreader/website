import showTeamLeaderboard from '../team-leaderboard-tables.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

fetch('/api/geoword/paid/results/team-leaderboard?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => showTeamLeaderboard(data.teamLeaderboard, packetName));

document.getElementById('team-link').href = `./team?packetName=${packetName}`;
fetch('/api/geoword/paid/results/has-team?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(({ hasTeam }) => document.getElementById('team-link-container').classList.toggle('d-none', !hasTeam));

showResultsHeader({ packetName, view: 'teams' });
