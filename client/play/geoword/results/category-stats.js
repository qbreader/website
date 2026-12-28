import showCategoryLeaderboards from '../category-leaderboards.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

fetch('/api/geoword/paid/results/category-stats?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => showCategoryLeaderboards(data.leaderboards, data.username));

showResultsHeader({ packetName, view: 'categories' });
