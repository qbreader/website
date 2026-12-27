import getUsername from '../../../../../database/account-info/get-username.js';
import getCategoryLeaderboard from '../../../../../database/geoword/paid/results/get-category-stats.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const username = await getUsername(res.locals.userId);
  const { packetName } = req.query;
  const leaderboards = await getCategoryLeaderboard({ packetNames: [packetName] });
  res.json({ leaderboards, username });
});

export default router;
