import createMatchTable from './create-match-table.js';
import { readSetStats, showSetPackets } from '../set-stats.js';
import showResultsHeader from '../../header/show-results-header.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');
const opponentTeamName = search.get('opponent');
const opponentUsername = search.get('player');

async function showMatches () {
  const url = opponentUsername
    ? '/api/geoword/set-results/head-to-head/players?' + new URLSearchParams({ opponentUsername, setName })
    : '/api/geoword/set-results/head-to-head/teams?' + new URLSearchParams({ opponentTeamName, setName });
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

/** Offers every other team, if you're on one. */
function showTeamForm (teamLeaderboard) {
  const teams = Object.values(teamLeaderboard).flat();
  const isOnTeam = teams.some(team => team.isYourTeam);
  const otherTeams = teams.filter(team => !team.isYourTeam);
  // A team is listed once for each division it has played
  const otherTeamNames = new Set(otherTeams.map(team => team.teamName));
  if (!isOnTeam || otherTeamNames.size === 0) { return; }

  const select = document.getElementById('opponent');
  for (const teamName of otherTeamNames) {
    select.add(new window.Option(teamName, teamName, false, teamName === opponentTeamName));
  }
  document.getElementById('team-form').classList.remove('d-none');
}

for (const input of document.querySelectorAll('input[name="setName"]')) {
  input.value = setName;
}
document.getElementById('player').value = opponentUsername ?? '';

fetch('/api/geoword/set-results/team-leaderboard?' + new URLSearchParams({ setName }))
  .then(readSetStats)
  .then(data => {
    showSetPackets(data.packetNames);
    showTeamForm(data.teamLeaderboard);
  });

if (opponentUsername || opponentTeamName) { showMatches(); }

showResultsHeader({ setName, view: 'head-to-head' });
