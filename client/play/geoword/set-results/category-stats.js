import { readSetStats, showSetPackets } from './set-stats.js';
import showCategoryLeaderboards from '../category-leaderboards.js';
import showResultsHeader from '../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');

fetch('/api/geoword/set-results/category-stats?' + new URLSearchParams({ setName }))
  .then(readSetStats)
  .then(data => {
    showSetPackets(data.packetNames);
    showCategoryLeaderboards(data.leaderboards, data.username);
  });

showResultsHeader({ setName, view: 'categories' });
