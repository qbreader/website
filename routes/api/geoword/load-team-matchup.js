import getTeamByName from '../../../database/geoword/team/get-team-by-name.js';
import validate, { rules } from '../../validators/schema.js';

/** Sets `res.locals.teams` to the teams of the set `res.locals.setId` named by `teamName` and `opponentTeamName`. */
export default async function loadTeamMatchup (req, res, next) {
  const { setId } = res.locals;
  const { opponentTeamName, teamName } = validate(req.query, {
    opponentTeamName: rules.string(),
    teamName: rules.string()
  });

  const teams = await Promise.all([teamName, opponentTeamName].map(name => getTeamByName(setId, name)));
  if (teams.some(team => !team)) {
    return res.status(404).send('No team has that name.');
  }
  if (teams[0]._id.equals(teams[1]._id)) {
    return res.status(400).send('A match needs two different teams.');
  }

  res.locals.teams = teams;
  next();
}
