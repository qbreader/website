import clearBonusStars from '../../../database/account-info/stars/clear-bonus-stars.js';

import { Router } from 'express';

const router = Router();

router.delete('/', async (req, res) => {
  const { userId } = res.locals;
  const count = await clearBonusStars(userId);
  res.status(200).json({ count });
});

export default router;
