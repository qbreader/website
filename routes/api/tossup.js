import validate, { rules } from '../validators/schema.js';
import getTossup from '../../database/qbreader/questions/get-tossup.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Tossup ID'); }
  const tossup = await getTossup({ _id });
  if (tossup === null) { return res.sendStatus(404); }

  res.json({ tossup });
});

export default router;
