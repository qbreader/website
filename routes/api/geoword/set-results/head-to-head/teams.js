import getTeamByName from '../../../../../database/geoword/get-team-by-name.js';
import getSetMatches from '../../../../../database/geoword/paid/results/get-set-matches.js';
import validate, { rules } from '../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetNames, setId, userId } = res.locals;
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

  const matches = await getSetMatches({ packetNames, teams, viewerId: userId });
  res.json({ matches });
});

export default router;
