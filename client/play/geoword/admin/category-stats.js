import showCategoryLeaderboards from '../category-leaderboards.js';
import { titleCase } from '../../../../shared/string-utils.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

document.getElementById('packet-name').textContent = titleCase(packetName);

fetch('/api/geoword/admin/category-stats?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => showCategoryLeaderboards(data.leaderboards));
