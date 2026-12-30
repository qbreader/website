import getSoloTossupGraphStats from '../../../../database/account-info/user-stats/get-solo-tossup-graph-stats.js';
import getTossupGraphStats from '../../../../database/account-info/user-stats/get-tossup-graph-stats.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const query = res.locals.statsFilters;
  const [soloStats, stats] = await Promise.all([
    getSoloTossupGraphStats(userId, query),
    getTossupGraphStats(userId, query)
  ]);
  return res.json({ soloStats, stats });
});

export default router;
