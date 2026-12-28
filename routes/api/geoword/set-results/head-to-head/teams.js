import getTeamByName from '../../../../../database/geoword/get-team-by-name.js';
import getTeam from '../../../../../database/geoword/get-team.js';
import getSetMatches from '../../../../../database/geoword/paid/results/get-set-matches.js';
import validate, { rules } from '../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetNames, setId, userId } = res.locals;
  const { opponentTeamName } = validate(req.query, { opponentTeamName: rules.string() });

  const team = await getTeam(setId, userId);
  if (!team) {
    return res.status(404).send('You are not on a team for this set.');
  }
  const opponent = await getTeamByName(setId, opponentTeamName);
  if (!opponent) {
    return res.status(404).send('No team has that name.');
  }
  if (team._id.equals(opponent._id)) {
    return res.status(400).send('A match needs two different teams.');
  }

  const matches = await getSetMatches({ packetNames, teams: [team, opponent], viewerId: userId });
  res.json({ matches });
});

export default router;
