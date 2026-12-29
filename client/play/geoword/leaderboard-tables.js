import createSortableTable from './create-sortable-table.js';
import createTabs from '../../scripts/utilities/create-tabs.js';
import { kebabCase } from '../../shared/string-utils.js';
import formatCelerity from '../../scripts/utilities/format-celerity.js';

function fillPlayerRows (tbody, players) {
  tbody.replaceChildren();
  let numberSkipped = 0;
  for (const index in players) {
    const { active, averageCorrectCelerity, isYou, numberCorrect, points, pointsPerGame, pointsPerTossup, tossupsHeard, username } = players[index];

    const row = tbody.insertRow();
    if (isYou) { row.classList.add('player-standings-you'); }
    row.insertCell().textContent = parseInt(index) + 1 - numberSkipped;
    const nameCell = row.insertCell();
    nameCell.textContent = username;
    if (isYou) {
      const label = document.createElement('span');
      label.className = 'visually-hidden';
      label.textContent = ' (you)';
      nameCell.appendChild(label);
    }
    row.insertCell().textContent = formatCelerity(averageCorrectCelerity ?? 0);
    row.insertCell().textContent = numberCorrect;
    row.insertCell().textContent = tossupsHeard;
    row.insertCell().textContent = tossupsHeard === 0 ? '–' : `${Math.round(100 * numberCorrect / tossupsHeard)}%`;
    row.insertCell().textContent = points;
    row.insertCell().textContent = (pointsPerTossup ?? 0.0).toFixed(2);
    row.insertCell().textContent = pointsPerGame?.toFixed(2) ?? '–';

    if (active === false) {
      row.classList.add('table-info');
      numberSkipped++;
    }
  }
}

function fillAverageRow (row, categoryStats) {
  row.classList.toggle('d-none', !categoryStats);
  if (!categoryStats) { return; }

  const celerity = formatCelerity(categoryStats.averageCorrectCelerity ?? 0);
  const pointsPerTossup = (categoryStats.averagePointsPerTossup ?? 0.0).toFixed(2);
  const values = ['', 'Average', celerity, '', '', '', '', pointsPerTossup, ''];
  row.replaceChildren();
  for (const value of values) {
    row.insertCell().textContent = value;
  }
}

/**
 * Builds the individual leaderboard tabs, one table per division, and the category dropdown.
 * Players with `active: false` are highlighted and left out of the ranking.
 * @param {object} options
 * @param {Object<string, Object[]>} options.categoryLeaderboards - division name -> each category's stats
 * @param {Object<string, Object[]>} options.leaderboard - division name -> each player's stats
 */
export default function showLeaderboard ({ categoryLeaderboards, leaderboard }) {
  const divs = createTabs({ tabNames: Object.keys(leaderboard) });
  const divisionTables = {};

  for (const division of Object.keys(leaderboard)) {
    const kebabed = kebabCase(division);
    const columns = { '#': true, Username: false, Celerity: true, Correct: true, TUH: true, 'Conv %': true, Points: true, PPTU: true, PPG: true };
    if (leaderboard[division].some(({ pointsPerGame }) => pointsPerGame !== null)) {
      const note = document.createElement('p');
      note.className = 'text-body-secondary small';
      note.textContent = 'Points and PPTU are how an individual did on a packet. PPG is based on points scored in matches against other teams.';
      divs[division].appendChild(note);
    }
    const wrapper = document.createElement('div');
    wrapper.className = 'table-responsive';
    divs[division].appendChild(wrapper);
    const table = createSortableTable({ className: 'table table-hover player-standings', columns, headerRows: 2, id: `${kebabed}-table`, parent: wrapper });
    const averageRow = table.tHead.insertRow();
    averageRow.className = 'table-active d-none';
    const tbody = table.createTBody();
    fillPlayerRows(tbody, leaderboard[division]);
    divisionTables[division] = { averageRow, tbody };
  }

  const categorySelect = document.getElementById('category');
  const categories = Object.values(categoryLeaderboards).flat().map(({ category }) => category);
  for (const category of new Set(categories.sort())) {
    categorySelect.add(new window.Option(category));
  }

  categorySelect.addEventListener('change', () => {
    const chosenCategory = categorySelect.value;
    for (const [division, { averageRow, tbody }] of Object.entries(divisionTables)) {
      const categoryStats = categoryLeaderboards[division]?.find(({ category }) => category === chosenCategory);
      const players = chosenCategory ? categoryStats?.players ?? [] : leaderboard[division];
      fillPlayerRows(tbody, players);
      fillAverageRow(averageRow, categoryStats);
      // the new rows are in their original order, so clear the arrows
      for (const th of tbody.closest('table').querySelectorAll('thead th')) {
        th.ariaSort = 'none';
        th.querySelector('.sort-indicator').className = 'sort-indicator';
      }
    }
  });
}
