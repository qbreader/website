import getTossupIds from '../../../database/account-info/stars/get-ids-tossup.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const ids = await getTossupIds(userId);
  res.json(ids);
});

export default router;
