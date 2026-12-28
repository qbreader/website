/**
 * Fills the team matchup form with a division's teams, and shows it if there are two to choose between.
 * Teams not named in the URL default to your team (or the first one) against the first other team.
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

  const yourTeam = teams.find(team => team.isYourTeam);
  teamSelect.value = teamName ?? yourTeam?.teamName ?? teams[0].teamName;

  const firstOtherTeam = teams.find(team => team.teamName !== teamSelect.value);
  opponentSelect.value = opponentTeamName ?? firstOtherTeam.teamName;
  document.getElementById('team-form').classList.remove('d-none');
}
