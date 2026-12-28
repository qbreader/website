/**
 * @param {string} setName
 * @returns {HTMLDivElement} a line of text links to the set's stats pages
 */
export default function createSetStatsLinks (setName) {
  const statsLinks = document.createElement('div');
  statsLinks.className = 'card-body py-2 small';
  statsLinks.append('Set stats: ');
  for (const [page, label] of [['', 'You'], ['category-stats', 'Categories'], ['leaderboard', 'Players'], ['team-leaderboard', 'Teams']]) {
    const a = document.createElement('a');
    a.href = `/play/geoword/set-results/${page}?` + new URLSearchParams({ setName });
    a.textContent = label;
    statsLinks.append(statsLinks.childElementCount > 0 ? ' | ' : '', a);
  }
  return statsLinks;
}
