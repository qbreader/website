import getBonusIds from '../../../database/account-info/stars/get-ids-bonus.js';
import getTossupIds from '../../../database/account-info/stars/get-ids-tossup.js';

import { Router } from 'express';

const router = Router();

router.get('/tossup-ids', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getTossupIds(userId);
  res.json(ids);
});

router.get('/bonus-ids', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getBonusIds(userId);
  res.json(ids);
});

export default router;
