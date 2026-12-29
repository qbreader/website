import validate, { rules } from '../../validators/schema.js';
import isStarredBonus from '../../../database/account-info/stars/is-starred-bonus.js';
import isStarredTossup from '../../../database/account-info/stars/is-starred-tossup.js';

import { Router } from 'express';

const router = Router();

router.get('/is-starred-tossup', async (req, res) => {
  const { userId } = res.locals;
  const { tossup_id: tossupId } = validate(req.query, { tossup_id: rules.objectId() });
  if (!tossupId) { return res.status(400).send('Invalid Tossup ID'); }
  res.json({ isStarred: await isStarredTossup(userId, tossupId) });
});

router.get('/is-starred-bonus', async (req, res) => {
  const { userId } = res.locals;
  const { bonus_id: bonusId } = validate(req.query, { bonus_id: rules.objectId() });
  if (!bonusId) { return res.status(400).send('Invalid Bonus ID'); }
  res.json({ isStarred: await isStarredBonus(userId, bonusId) });
});

export default router;
