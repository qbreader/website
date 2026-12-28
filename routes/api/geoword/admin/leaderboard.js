import getCategoryLeaderboard from '../../../../database/geoword/paid/results/get-category-stats.js';
import getLeaderboard from '../../../../database/geoword/paid/results/get-leaderboard.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  req.query.includeInactive = req.query.includeInactive === 'true';
  const { includeInactive, packetName } = req.query;
  const viewerId = res.locals.userId;
  const [leaderboard, categoryLeaderboards] = await Promise.all([
    getLeaderboard({ includeInactive, packetName, viewerId }),
    getCategoryLeaderboard({ includeInactive, packetNames: [packetName], viewerId })
  ]);
  res.json({ categoryLeaderboards, leaderboard });
});

export default router;
