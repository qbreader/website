import getAllBonusStats from '../../../../database/account-info/user-stats/get-all-bonus-stats.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const stats = await getAllBonusStats(userId);
  res.json(stats);
});

export default router;
