import validate, { rules } from '../../validators/schema.js';
import { getSingleTossupStats } from '../../../database/account-info/question-stats/get-single-question-stats.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Tossup ID'); }
  const stats = await getSingleTossupStats({ _id });
  res.json({ stats });
});

export default router;
