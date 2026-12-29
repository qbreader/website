import validate, { rules } from '../validators/schema.js';
import getPgLookup from '../../database/qbreader/questions/get-pg-lookup.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const options = validate(req.query, { limit: rules.int.limit, word: rules.string.word });
  const result = await getPgLookup(options);
  res.json(result);
});

export default router;
