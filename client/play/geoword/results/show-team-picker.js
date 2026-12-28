import getDefaultMatchup from './get-default-matchup.js';

/**
 * Fills the team matchup form with a division's teams, and shows it if there are two to choose between.
 * @param {object} options
 * @param {string} options.division
 * @param {string | null} options.opponentTeamName
 * @param {string} options.packetName
 * @param {string | null} options.teamName
 */
export default async function showTeamPicker ({ division, opponentTeamName, packetName, teamName }) {
  const response = await fetch('/api/geoword/paid/results/team-leaderboard?' + new URLSearchParams({ packetName }));
  const { teamLeaderboard } = await response.json();
  const teams = teamLeaderboard[division] ?? [];
  if (teams.length < 2) { return; }

  const teamSelect = document.getElementById('team');
  const opponentSelect = document.getElementById('opponent');
  for (const team of teams) {
    teamSelect.add(new window.Option(team.teamName));
    opponentSelect.add(new window.Option(team.teamName));
  }

  const matchup = getDefaultMatchup({ opponentTeamNameFromUrl: opponentTeamName, teamNameFromUrl: teamName, teams });
  teamSelect.value = matchup.teamName;
  opponentSelect.value = matchup.opponentTeamName;
  document.getElementById('team-form').classList.remove('d-none');
}
