import validate, { rules } from '../validators/schema.js';
import getSingleBonusStats from '../../database/account-info/question-stats/get-single-bonus-stats.js';
import getSingleTossupStats from '../../database/account-info/question-stats/get-single-tossup-stats.js';

import { Router } from 'express';
const router = Router();

router.get('/tossup', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Tossup ID'); }
  const stats = await getSingleTossupStats({ _id });
  res.json({ stats });
});

router.get('/bonus', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Bonus ID'); }
  const stats = await getSingleBonusStats({ _id });
  res.json({ stats });
});

export default router;
