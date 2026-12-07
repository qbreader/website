import isStarredBonus from '../../../database/account-info/stars/is-starred-bonus.js';

import { Router } from 'express';
import { ObjectId } from 'mongodb';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  let bonusId;
  try { bonusId = new ObjectId(req.query.bonus_id); } catch { return res.status(400).send('Invalid Bonus ID'); }
  res.json({ isStarred: await isStarredBonus(userId, bonusId) });
});

export default router;
