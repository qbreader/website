import getManagedSetList from '../../../../database/geoword/get-managed-set-list.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const setList = await getManagedSetList(res.locals.userId);
  res.json({ setList });
});

export default router;
