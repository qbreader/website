import createMatchTable from './create-match-table.js';
import { readSetStats, showSetPackets } from '../set-stats.js';
import showResultsHeader from '../../header/show-results-header.js';
import showTeamPicker from '../../results/show-team-picker.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');
const teamName = search.get('team');
const opponentTeamName = search.get('opponent');
const opponentUsername = search.get('player');

async function showMatches () {
  const url = opponentUsername
    ? '/api/geoword/set-results/head-to-head/players?' + new URLSearchParams({ opponentUsername, setName })
    : '/api/geoword/set-results/head-to-head/teams?' + new URLSearchParams({ opponentTeamName, setName, teamName });
  const response = await fetch(url);

  if (!response.ok) {
    const error = document.getElementById('error');
    error.textContent = await response.text();
    error.classList.remove('d-none');
    return;
  }

  const { matches } = await response.json();
  const container = document.getElementById('matches');
  if (matches.length === 0) {
    container.textContent = 'No packet has been finished by both sides in the same division.';
    return;
  }
  container.append(createMatchTable({ matches, opponentUsername }));
}

for (const input of document.querySelectorAll('input[name="setName"]')) {
  input.value = setName;
}
document.getElementById('player').value = opponentUsername ?? '';

Promise.all([
  fetch('/api/geoword/set-results/team-list?' + new URLSearchParams({ setName })).then(readSetStats),
  fetch('/api/geoword/my-teams').then(response => response.json())
]).then(([{ packetNames, teamList }, { teams }]) => {
  showSetPackets(packetNames);
  const teamNames = teamList.map(team => team.teamName);
  const yourTeamName = teams.find(team => team.set.name === setName)?.teamName;
  showTeamPicker({ opponentTeamName, teamName, teamNames, yourTeamName });
});

if (opponentUsername || opponentTeamName) { showMatches(); }

showResultsHeader({ setName, view: 'head-to-head' });
