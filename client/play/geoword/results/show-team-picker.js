/**
 * Fills the team matchup form with a division's teams, and shows it if there are two to choose between.
 * The viewer's team is the default first side.
 * @param {object} options
 * @param {string} options.division
 * @param {string | null} options.opponentName
 * @param {string} options.packetName
 * @param {string | null} options.teamName
 */
export default async function showTeamPicker ({ division, opponentName, packetName, teamName }) {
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

  const yourTeamName = teams.find(team => team.isYourTeam)?.teamName;
  teamSelect.value = teamName ?? yourTeamName ?? teams[0].teamName;
  opponentSelect.value = opponentName ?? teams.find(team => team.teamName !== teamSelect.value).teamName;
  document.getElementById('team-form').classList.remove('d-none');
}
