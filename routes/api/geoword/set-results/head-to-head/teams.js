import getSetMatches from '../../../../../database/geoword/paid/results/get-set-matches.js';
import loadTeamMatchup from '../../load-team-matchup.js';

import { Router } from 'express';

const router = Router();

router.use(loadTeamMatchup);

router.get('/', async (req, res) => {
  const { packetNames, teams, userId } = res.locals;

  const matches = await getSetMatches({ packetNames, teams, viewerId: userId });
  res.json({ matches });
});

export default router;
