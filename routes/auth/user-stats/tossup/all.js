import getAllTossupStats from '../../../../database/account-info/user-stats/get-all-tossup-stats.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const stats = await getAllTossupStats(userId);
  res.json(stats);
});

export default router;
