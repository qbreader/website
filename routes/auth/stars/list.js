import getBonusStars from '../../../database/account-info/stars/get-bonus-stars.js';
import getTossupStars from '../../../database/account-info/stars/get-tossup-stars.js';

import { Router } from 'express';

const router = Router();

router.get('/tossups', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getTossupStars(userId);
  res.status(200).json(stars);
});

router.get('/bonuses', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getBonusStars(userId);
  res.status(200).json(stars);
});

export default router;
