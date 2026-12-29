import validate, { rules } from '../../validators/schema.js';
import leaderboard from '../../../database/account-info/leaderboard.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { limit } = validate(req.query, { limit: rules.int({ defaultValue: 0, lowerBound: 0 }) });
  const data = await leaderboard(limit);
  res.json({ data });
});

export default router;
