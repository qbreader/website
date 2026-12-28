import createSortableTable from './create-sortable-table.js';
import getCategoryPlayers from './get-category-players.js';
import createTabs from '../../scripts/utilities/create-tabs.js';
import { kebabCase } from '../../shared/string-utils.js';
import formatCelerity from '../../scripts/utilities/format-celerity.js';

function fillRows (tbody, players) {
  tbody.replaceChildren();
  let numberSkipped = 0;
  for (const index in players) {
    const { active, averageCorrectCelerity, isYou, numberCorrect, points, pointsPerGame, pointsPerTossup, tossupsHeard, username } = players[index];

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
 * Builds the individual leaderboard tabs, one table per division.
 * Players with `active: false` are highlighted and left out of the ranking.
 * @param {Object<string, Object[]>} leaderboard - division name -> each player's stats
 * @param {object} [byCategory] - adds a choice of category to `#category`
 * @param {Object<string, Object[]>} byCategory.categoryLeaderboards - division name -> each category's stats
 * @param {string} byCategory.myUsername
 */
export default function showLeaderboard (leaderboard, byCategory) {
  const divs = createTabs({ tabNames: Object.keys(leaderboard) });
  const tables = {};

  for (const division of Object.keys(leaderboard)) {
    const kebabed = kebabCase(division);
    const columns = { '#': true, Username: false, Celerity: true, Correct: true, TUH: true, 'Conv %': true, Points: true, PPTU: true, PPG: true };
    const table = createSortableTable({ className: 'table table-hover player-standings', columns, headerRows: 2, id: `${kebabed}-table` });
    const averageRow = table.tHead.insertRow();
    averageRow.className = 'table-active d-none';
    const tbody = table.createTBody();
    fillRows(tbody, leaderboard[division]);
    tables[division] = { averageRow, tbody };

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

  if (!byCategory) { return; }

  const { categoryLeaderboards, myUsername } = byCategory;
  const select = document.getElementById('category');
  const categories = Object.values(categoryLeaderboards).flat().map(({ category }) => category);
  for (const category of [...new Set(categories)].sort()) {
    select.add(new window.Option(category));
  }

  select.addEventListener('change', () => {
    for (const [division, { averageRow, tbody }] of Object.entries(tables)) {
      const categoryStats = categoryLeaderboards[division]?.find(({ category }) => category === select.value);
      const players = select.value ? getCategoryPlayers({ categoryStats, myUsername }) : leaderboard[division];
      fillRows(tbody, players);
      fillAverageRow(averageRow, categoryStats);
    }
  });
}
