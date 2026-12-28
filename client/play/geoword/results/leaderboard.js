import showLeaderboard from '../leaderboard-tables.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

Promise.all([
  fetch('/api/geoword/paid/results/leaderboard?' + new URLSearchParams({ packetName })).then(response => response.json()),
  fetch('/api/geoword/paid/results/category-stats?' + new URLSearchParams({ packetName })).then(response => response.json())
]).then(([{ leaderboard }, { leaderboards, username }]) =>
  showLeaderboard({ categoryLeaderboards: leaderboards, leaderboard, viewerUsername: username }));

showResultsHeader({ packetName, view: 'players' });
