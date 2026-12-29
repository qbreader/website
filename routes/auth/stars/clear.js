import clearStars from '../../../database/account-info/stars/clear-stars.js';

import { Router } from 'express';

const router = Router();

router.delete('/clear-tossup-stars', async (req, res) => {
  const { userId } = res.locals;
  const count = await clearStars({ questionType: 'tossup', userId });
  res.status(200).json({ count });
});

router.delete('/clear-bonus-stars', async (req, res) => {
  const { userId } = res.locals;
  const count = await clearStars({ questionType: 'bonus', userId });
  res.status(200).json({ count });
});

export default router;
