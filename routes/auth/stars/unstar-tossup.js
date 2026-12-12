import unstarTossup from '../../../database/account-info/stars/unstar-tossup.js';

import { Router } from 'express';
import { ObjectId } from 'mongodb';

const router = Router();

router.put('/', async (req, res) => {
  const { userId } = res.locals;
  let tossupId;
  try { tossupId = new ObjectId(req.body.tossup_id); } catch { return res.status(400).send('Invalid Tossup ID'); }
  await unstarTossup(userId, tossupId);
  res.sendStatus(200);
});

export default router;
