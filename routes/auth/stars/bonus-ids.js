import getBonusIds from '../../../database/account-info/stars/get-ids-bonus.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getBonusIds(userId);
  res.json(ids);
});

export default router;
