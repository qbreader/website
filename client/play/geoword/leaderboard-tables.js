import createTabs from '../../scripts/utilities/create-tabs.js';
import { kebabCase } from '../../shared/string-utils.js';
import formatCelerity from '../../scripts/utilities/format-celerity.js';
import sortTable from '../../scripts/utilities/tables.js';

/**
 * Builds the individual leaderboard tabs, one table per division.
 * Players with `active: false` are highlighted and left out of the ranking.
 * @param {Object<string, Object[]>} leaderboard - division name -> each player's stats
 */
export default function showLeaderboard (leaderboard) {
  const divs = createTabs({ tabNames: Object.keys(leaderboard) });

  for (const division of Object.keys(leaderboard)) {
    const kebabed = kebabCase(division);
    const table = document.createElement('table');
    table.className = 'table table-hover player-standings';
    table.id = `${kebabed}-table`;
    const thead = table.createTHead();
    const theadRow = thead.insertRow();
    const labels = ['#', 'Username', 'Celerity', 'Correct', 'TUH', 'Conv %', 'Points', 'PPTU', 'PPG'];
    const numeric = [true, false, true, true, true, true, true, true, true];
    for (const index in labels) {
      const label = labels[index];
      const cell = document.createElement('th');
      cell.textContent = label;
      cell.scope = 'col';
      cell.className = 'text-nowrap';
      cell.addEventListener('click', () => sortTable(index, numeric[index], table.id, 1, 0));
      theadRow.appendChild(cell);
    }
    const tbody = table.createTBody();
    let numberSkipped = 0;
    for (const index in leaderboard[division]) {
      const { active, averageCorrectCelerity, isYou, numberCorrect, points, pointsPerGame, pointsPerTossup, tossupsHeard, username } = leaderboard[division][index];

      const row = tbody.insertRow();
      if (isYou) { row.classList.add('player-standings-you'); }
      row.insertCell().textContent = parseInt(index) + 1 - numberSkipped;
      const name = row.insertCell();
      name.textContent = username;
      if (isYou) {
        const label = document.createElement('span');
        label.className = 'visually-hidden';
        label.textContent = ' (you)';
        name.appendChild(label);
      }
      row.insertCell().textContent = formatCelerity(averageCorrectCelerity ?? 0);
      row.insertCell().textContent = numberCorrect;
      row.insertCell().textContent = tossupsHeard;
      row.insertCell().textContent = tossupsHeard === 0 ? '–' : `${Math.round(100 * numberCorrect / tossupsHeard)}%`;
      row.insertCell().textContent = points;
      row.insertCell().textContent = (pointsPerTossup ?? 0.0).toFixed(2);
      row.insertCell().textContent = pointsPerGame === null ? '–' : pointsPerGame.toFixed(2);

      if (active === false) {
        row.classList.add('table-info');
        numberSkipped++;
      }
    }
    if (leaderboard[division].some(({ pointsPerGame }) => pointsPerGame !== null)) {
      const note = document.createElement('p');
      note.className = 'text-body-secondary small';
      note.textContent = 'Points and PPTU are how an individual did on a packet. PPG is based on points scored in matches against other teams.';
      divs[division].appendChild(note);
    }
    const wrapper = document.createElement('div');
    wrapper.className = 'table-responsive';
    wrapper.appendChild(table);
    divs[division].appendChild(wrapper);
  }
}
