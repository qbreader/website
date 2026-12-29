import validate, { rules } from '../../../validators/schema.js';
import getCategoryLeaderboard from '../../../../database/geoword/paid/results/get-category-stats.js';
import getLeaderboard from '../../../../database/geoword/paid/results/get-leaderboard.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { includeInactive, packetName } = validate(req.query, { includeInactive: rules.boolean(), packetName: rules.string() });
  const viewerId = res.locals.userId;
  const [leaderboard, categoryLeaderboards] = await Promise.all([
    getLeaderboard({ includeInactive, packetName, viewerId }),
    getCategoryLeaderboard({ includeInactive, packetNames: [packetName], viewerId })
  ]);
  res.json({ categoryLeaderboards, leaderboard });
});

export default router;
