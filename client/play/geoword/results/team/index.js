import { titleCase } from '../../../../../shared/string-utils.js';
import formatCelerity from '../../../../scripts/utilities/format-celerity.js';
import showResultsHeader from '../../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');
const teamName = search.get('teamName');
const division = search.get('division');

document.getElementById('packet-name').textContent = titleCase(packetName);

/**
 * @param {string} text
 * @param {'th' | 'td'} tag
 * @returns {HTMLTableCellElement}
 */
function createCell (text, tag = 'td') {
  const cell = document.createElement(tag);
  cell.textContent = text;
  return cell;
}

/**
 * @param {{ givenAnswer: string, points: number, celerity: number, counted: boolean } | undefined} buzz
 * @returns {HTMLTableCellElement} the buzz and what it scored, boxed if it counted for the team
 */
function createBuzzCell (buzz) {
  if (!buzz) { return createCell('—'); }

  const { givenAnswer, points, celerity, counted } = buzz;
  const cell = createCell(givenAnswer);
  const color = points > 0 ? 'table-success' : points < 0 ? 'table-danger' : '';
  cell.className = `text-break ${color} ${counted ? 'border border-3 border-primary' : ''}`;

  const details = document.createElement('small');
  details.className = 'd-block text-body-secondary';
  details.textContent = `${formatCelerity(celerity ?? 0)} ${points > 0 ? '+' : ''}${points}`;
  cell.appendChild(details);

  if (counted) {
    const label = document.createElement('span');
    label.className = 'visually-hidden';
    label.textContent = 'Counted for the team';
    cell.appendChild(label);
  }
  return cell;
}

showResultsHeader({ packetName, view: 'teams' });

const response = await fetch(teamName
  ? '/api/geoword/admin/team?' + new URLSearchParams({ packetName, teamName, division: division ?? '', includeInactive: true })
  : '/api/geoword/results/team?' + new URLSearchParams({ packetName }));

if (!response.ok) {
  const error = document.getElementById('error');
  error.textContent = response.status === 401 ? 'You must log in first.' : await response.text();
  error.classList.remove('d-none');
} else {
  const { teamName: viewedTeamName, division: viewedDivision, members, questions } = await response.json();

  document.getElementById('team-name').textContent = viewedTeamName;
  document.getElementById('packet-name').textContent += ` (${viewedDivision})`;

  const headRow = document.createElement('tr');
  headRow.append(createCell('#', 'th'), createCell('Answer', 'th'));
  for (const member of members) {
    const header = createCell(member.isYou ? `${member.username} (you)` : member.username, 'th');
    if (!member.finished) {
      const note = document.createElement('i');
      note.className = 'fw-normal d-block';
      note.textContent = 'not finished';
      header.appendChild(note);
    }
    headRow.appendChild(header);
  }
  document.getElementById('team-table-head').replaceChildren(headRow);

  document.getElementById('team-table-body').replaceChildren(...questions.map(question => {
    const row = document.createElement('tr');
    const answerCell = document.createElement('td');
    answerCell.innerHTML = question.answer;
    row.append(createCell(question.questionNumber), answerCell);
    for (const member of members) {
      row.appendChild(createBuzzCell(question.buzzes.find(buzz => buzz.username === member.username)));
    }
    return row;
  }));

  document.getElementById('unfinished-note').classList.toggle('d-none', members.every(member => member.finished));
  document.getElementById('team-table').classList.remove('d-none');
}
