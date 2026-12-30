import getSetList from '../../../database/geoword/sets/get-set-list.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const setList = await getSetList();
  res.json({ setList });
});

export default router;
