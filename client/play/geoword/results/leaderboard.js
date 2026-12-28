import showLeaderboard from '../leaderboard-tables.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

fetch('/api/geoword/paid/results/leaderboard?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => showLeaderboard(data.leaderboard));

showResultsHeader({ packetName, view: 'players' });
