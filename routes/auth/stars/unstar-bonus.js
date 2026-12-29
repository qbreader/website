import validate, { rules } from '../../validators/schema.js';
import unstarBonus from '../../../database/account-info/stars/unstar-bonus.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { userId } = res.locals;
  const { bonus_id: bonusId } = validate(req.body, { bonus_id: rules.objectId() });
  if (!bonusId) { return res.status(400).send('Invalid Bonus ID'); }
  await unstarBonus(userId, bonusId);
  res.sendStatus(200);
});

export default router;
