import getPlayersAsTeams from '../../../../../database/geoword/get-players-as-teams.js';
import getSetMatches from '../../../../../database/geoword/paid/results/get-set-matches.js';
import validate, { rules } from '../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetNames, userId } = res.locals;
  const { opponentUsername } = validate(req.query, { opponentUsername: rules.string() });

  const teams = await getPlayersAsTeams({ opponentUsername, viewerId: userId });
  if (!teams) {
    return res.status(404).send('No player has that username.');
  }
  const opponentId = teams[1].members[0];
  if (opponentId.equals(userId)) {
    return res.status(400).send('Choose a player other than yourself.');
  }

  // Includes buzzes left out of rankings, such as an admin's
  const matches = await getSetMatches({ includeInactive: true, packetNames, teams, viewerId: userId });
  res.json({ matches });
});

export default router;
