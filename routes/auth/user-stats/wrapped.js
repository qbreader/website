import getUserId from '../../../database/account-info/get-user-id.js';
import getWrappedStats from '../../../database/account-info/user-stats/get-wrapped-stats.js';
import { getStatsYear, getStatsYearRange, isWrappedSeason } from '../../../shared/stats-time.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  if (!isWrappedSeason()) { return res.sendStatus(404); }

  const currentYear = getStatsYear();
  const { allTime, year } = validate(req.query, {
    allTime: rules.boolean(),
    year: rules.int({ defaultValue: currentYear, lowerBound: 2000, upperBound: currentYear })
  });

  const userId = await getUserId(req.session.username);
  const dateRange = allTime ? { startDate: null, endDate: null } : getStatsYearRange(year);
  const stats = await getWrappedStats(userId, dateRange);

  res.json({ allTime, year, ...stats });
});

export default router;
