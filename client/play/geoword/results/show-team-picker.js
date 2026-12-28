/**
 * Fills the team matchup form, and shows it if there are two teams to choose between.
 * Teams not named in the URL default to your team (or the first one) against the first other team.
 * @param {object} options
 * @param {string | null} options.opponentTeamName
 * @param {string | null} options.teamName
 * @param {string[]} options.teamNames
 * @param {string} [options.yourTeamName]
 */
export default function showTeamPicker ({ opponentTeamName, teamName, teamNames, yourTeamName }) {
  if (teamNames.length < 2) { return; }

  const teamSelect = document.getElementById('team');
  const opponentSelect = document.getElementById('opponent');
  for (const name of teamNames) {
    teamSelect.add(new window.Option(name));
    opponentSelect.add(new window.Option(name));
  }

  teamSelect.value = teamName ?? yourTeamName ?? teamNames[0];
  opponentSelect.value = opponentTeamName ?? teamNames.find(name => name !== teamSelect.value);
  document.getElementById('team-form').classList.remove('d-none');
}
