/**
 * The teams the matchup form starts on: the ones being viewed, else the viewer's against another.
 * @param {object} options
 * @param {string | null} options.opponentName
 * @param {string | null} options.teamName
 * @param {Array<{ teamName: string, isYourTeam: boolean }>} options.teams - at least two
 */
export default function chooseTeams ({ opponentName, teamName, teams }) {
  const yourTeamName = teams.find(team => team.isYourTeam)?.teamName;
  const firstTeamName = teamName ?? yourTeamName ?? teams[0].teamName;

  return {
    opponentName: opponentName ?? teams.find(team => team.teamName !== firstTeamName).teamName,
    teamName: firstTeamName
  };
}
