import showLeaderboard from '../leaderboard-tables.js';
import { titleCase } from '../../../../shared/string-utils.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

document.getElementById('packet-name').textContent = titleCase(packetName);

fetch('/api/geoword/admin/leaderboard?' + new URLSearchParams({ packetName, includeInactive: true }))
  .then(response => response.json())
  .then(data => showLeaderboard(data.leaderboard));
