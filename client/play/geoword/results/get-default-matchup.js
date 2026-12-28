/**
 * The two teams to preselect in the dropdowns: the ones in the URL, or else your team (or the first team,
 * if you have none) against the first other team.
 * @param {object} options
 * @param {string | null} options.opponentTeamNameFromUrl
 * @param {string | null} options.teamNameFromUrl
 * @param {Array<{ teamName: string, isYourTeam: boolean }>} options.teams - at least two
 */
export default function getDefaultMatchup ({ opponentTeamNameFromUrl, teamNameFromUrl, teams }) {
  const yourTeam = teams.find(team => team.isYourTeam);
  const teamName = teamNameFromUrl ?? yourTeam?.teamName ?? teams[0].teamName;

  const firstOtherTeam = teams.find(team => team.teamName !== teamName);
  const opponentTeamName = opponentTeamNameFromUrl ?? firstOtherTeam.teamName;

  return { opponentTeamName, teamName };
}
