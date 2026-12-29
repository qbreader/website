import clearBonusStars from '../../../database/account-info/stars/clear-bonus-stars.js';
import clearTossupStars from '../../../database/account-info/stars/clear-tossup-stars.js';

import { Router } from 'express';

const router = Router();

router.delete('/clear-tossup-stars', async (req, res) => {
  const { userId } = res.locals;
  const count = await clearTossupStars(userId);
  res.status(200).json({ count });
});

router.delete('/clear-bonus-stars', async (req, res) => {
  const { userId } = res.locals;
  const count = await clearBonusStars(userId);
  res.status(200).json({ count });
});

export default router;
