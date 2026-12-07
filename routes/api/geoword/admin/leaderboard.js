import getLeaderboard from '../../../../database/geoword/paid/results/get-leaderboard.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  req.query.includeInactive = req.query.includeInactive === 'true';
  const { includeInactive, packetName } = req.query;
  const leaderboard = await getLeaderboard({ includeInactive, packetName, viewerId: res.locals.userId });
  res.json({ leaderboard });
});

export default router;
