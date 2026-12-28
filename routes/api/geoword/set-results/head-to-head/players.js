import getSetMatches from '../../../../../database/geoword/paid/results/get-set-matches.js';
import setPlayerTeams from '../../set-player-teams.js';

import { Router } from 'express';

const router = Router();

router.get('/', setPlayerTeams, async (req, res) => {
  const { packetNames, teams, userId } = res.locals;

  // Includes buzzes left out of rankings, such as an admin's
  const matches = await getSetMatches({ includeInactive: true, packetNames, teams, viewerId: userId });
  res.json({ matches });
});

export default router;
