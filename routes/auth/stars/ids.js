import getStarIds from '../../../database/account-info/stars/get-star-ids.js';

import { Router } from 'express';

const router = Router();

router.get('/tossup-ids', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getStarIds({ questionType: 'tossup', userId });
  res.json(ids);
});

router.get('/bonus-ids', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getStarIds({ questionType: 'bonus', userId });
  res.json(ids);
});

export default router;
