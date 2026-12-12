import getUserStats from '../../../../../database/geoword/paid/results/get-user-stats.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { packetName } = req.query;
  const { buzzArray, division, leaderboard } = await getUserStats(packetName, userId);
  res.json({ buzzArray, division, leaderboard });
});

export default router;
