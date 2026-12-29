import validate, { rules } from '../../validators/schema.js';
import starBonus from '../../../database/account-info/stars/star-bonus.js';
import starTossup from '../../../database/account-info/stars/star-tossup.js';

import { Router } from 'express';

const router = Router();

router.put('/star-tossup', async (req, res) => {
  const { userId } = res.locals;
  const { tossup_id: tossupId } = validate(req.body, { tossup_id: rules.objectId() });
  if (!tossupId) { return res.status(400).send('Invalid Tossup ID'); }
  await starTossup(userId, tossupId);
  res.sendStatus(200);
});

router.put('/star-bonus', async (req, res) => {
  const { userId } = res.locals;
  const { bonus_id: bonusId } = validate(req.body, { bonus_id: rules.objectId() });
  if (!bonusId) { return res.status(400).send('Invalid Bonus ID'); }
  await starBonus(userId, bonusId);
  res.sendStatus(200);
});

export default router;
