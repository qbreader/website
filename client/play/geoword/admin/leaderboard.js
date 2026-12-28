import showLeaderboard from '../leaderboard-tables.js';
import { titleCase } from '../../../../shared/string-utils.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');

document.getElementById('packet-name').textContent = titleCase(packetName);

Promise.all([
  fetch('/api/geoword/admin/leaderboard?' + new URLSearchParams({ packetName, includeInactive: true })).then(response => response.json()),
  fetch('/api/geoword/admin/category-stats?' + new URLSearchParams({ packetName })).then(response => response.json())
]).then(([{ leaderboard }, { leaderboards }]) =>
  showLeaderboard({ categoryLeaderboards: leaderboards, leaderboard }));
