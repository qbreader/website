import allRouter from './all.js';
import graphRouter from './graph.js';
import getSummaryBonusStats from '../../../../database/account-info/user-stats/get-summary-bonus-stats.js';
import replaceSetIdsWithNames from '../../../../database/qbreader/replace-set-ids-with-names.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { difficulties, setName, includeMultiplayer, includeSingleplayer, startDate, endDate } = req.query;
  const query = { difficulties, setName, includeMultiplayer, includeSingleplayer, startDate, endDate };

  const [categoryStats, subcategoryStats, alternateSubcategoryStats, setStats] = await Promise.all([
    getSummaryBonusStats(userId, 'category', query),
    getSummaryBonusStats(userId, 'subcategory', query),
    getSummaryBonusStats(userId, 'alternate_subcategory', query),
    getSummaryBonusStats(userId, 'set_id', query)
  ]);

  res.json({
    'category-stats': categoryStats,
    'subcategory-stats': subcategoryStats,
    'alternate-subcategory-stats': alternateSubcategoryStats,
    'set-stats': await replaceSetIdsWithNames(setStats)
  });
});

router.use('/all', allRouter);
router.use('/graph', graphRouter);

export default router;
