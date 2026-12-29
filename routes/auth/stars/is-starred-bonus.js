import validate, { rules } from '../../validators/schema.js';
import isStarredBonus from '../../../database/account-info/stars/is-starred-bonus.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { bonus_id: bonusId } = validate(req.query, { bonus_id: rules.objectId() });
  if (!bonusId) { return res.status(400).send('Invalid Bonus ID'); }
  res.json({ isStarred: await isStarredBonus(userId, bonusId) });
});

export default router;
