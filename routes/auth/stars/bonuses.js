import getBonusStars from '../../../database/account-info/stars/get-bonus-stars.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getBonusStars(userId);
  res.status(200).json(stars);
});

export default router;
