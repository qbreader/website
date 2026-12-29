import showLeaderboard from '../../leaderboard-tables.js';
import showResultsHeader from '../../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

fetch('/api/geoword/results/leaderboard?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(showLeaderboard);

showResultsHeader({ packetName, view: 'players' });
