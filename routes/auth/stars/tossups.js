import getTossupStars from '../../../database/account-info/stars/get-tossup-stars.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getTossupStars(userId);
  res.status(200).json(stars);
});

export default router;
