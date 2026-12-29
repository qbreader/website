import validate, { rules } from '../validators/schema.js';
import getBonus from '../../database/qbreader/questions/get-bonus.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Bonus ID'); }
  const bonus = await getBonus({ _id });
  if (bonus === null) { return res.sendStatus(404); }
  res.json({ bonus });
});

export default router;
