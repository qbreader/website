import createSortableTable from './create-sortable-table.js';
import createTabs from '../../scripts/utilities/create-tabs.js';
import { escapeHTML, kebabCase } from '../../shared/string-utils.js';
import formatCelerity from '../../scripts/utilities/format-celerity.js';

/**
 * Builds the category leaderboard tabs and fills them in.
 * @param {Object<string, Object[]>} leaderboards - division name -> each category's leaderboard
 * @param {string} myUsername - the viewer, whose row is highlighted
 */
export default function showCategoryLeaderboards (leaderboards, myUsername) {
  const divs = createTabs({ tabNames: Object.keys(leaderboards) });

  for (const division of Object.keys(leaderboards)) {
    const kebabed = kebabCase(division);
    const labels = ['#', 'Username', 'Celerity', 'Correct', 'Points', 'PPTU'];
    const numeric = [true, false, true, true, true, true];
    const table = createSortableTable({ className: 'table table-hover', headerRows: 2, id: `${kebabed}-table`, labels, numeric });
    const averageRow = table.tHead.insertRow();
    averageRow.id = `${kebabed}-leaderboard-average`;
    averageRow.className = 'table-active';
    const tbody = table.createTBody();
    tbody.id = `${kebabed}-leaderboard-body`;
    tbody.className = 'table-group-divider';
    divs[division].appendChild(table);
  }

  const firstLeaderboard = leaderboards[Object.keys(leaderboards)[0]];
  for (const index in firstLeaderboard) {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = firstLeaderboard[index].category;
    document.getElementById('category').appendChild(option);
  }

  function updateLeaderboardDisplay (index) {
    for (const division of Object.keys(leaderboards)) {
      const kebabed = kebabCase(division);
      const leaderboard = leaderboards[division];
      const users = leaderboard[index].users;

      let innerHTML = '';
      for (const index in users) {
        const user = users[index].user;
        const { username, numberCorrect, points, pointsPerTossup, averageCorrectCelerity } = user;

        innerHTML += `
      <tr ${username === myUsername && 'class="table-info"'}>
          <td>${parseInt(index) + 1}</td>
          <th scope="row">${escapeHTML(username)}</th>
          <td>${formatCelerity(averageCorrectCelerity ?? 0)}</td>
          <td>${numberCorrect}</td>
          <td>${points}</td>
          <td>${(pointsPerTossup ?? 0.0).toFixed(2)}</td>
      </tr>
    `;
      }

      document.getElementById(`${kebabed}-leaderboard-body`).innerHTML = innerHTML;

      document.getElementById(`${kebabed}-leaderboard-average`).innerHTML = `
        <td></td>
        <th scope="row">Average</th>
        <td>${formatCelerity(leaderboard[index].averageCorrectCelerity ?? 0)}</td>
        <td></td>
        <td></td>
        <td>${(leaderboard[index].averagePoints ?? 0.0).toFixed(2)}</td>
    `;
    }
  }

  document.getElementById('category').addEventListener('change', event => {
    updateLeaderboardDisplay(event.target.value);
  });

  updateLeaderboardDisplay(0);
}
