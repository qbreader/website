import getPlayersAsTeams from '../../../database/geoword/team/get-players-as-teams.js';
import validate, { rules } from '../../validators/schema.js';

/** Sets `res.locals.teams` to the viewer and the player named by `opponentUsername`, as one-person teams. */
export default async function loadPlayerMatchup (req, res, next) {
  const { userId } = res.locals;
  const { opponentUsername } = validate(req.query, { opponentUsername: rules.string() });

  const teams = await getPlayersAsTeams({ opponentUsername, viewerId: userId });
  if (!teams) {
    return res.status(404).send('No player has that username.');
  }
  const opponentId = teams[1].members[0];
  if (opponentId.equals(userId)) {
    return res.status(400).send('Choose a player other than yourself.');
  }

  res.locals.teams = teams;
  next();
}
