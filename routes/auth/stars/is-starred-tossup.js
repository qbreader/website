import validate, { rules } from '../../validators/schema.js';
import isStarredTossup from '../../../database/account-info/stars/is-starred-tossup.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { tossup_id: tossupId } = validate(req.query, { tossup_id: rules.objectId() });
  if (!tossupId) { return res.status(400).send('Invalid Tossup ID'); }
  res.json({ isStarred: await isStarredTossup(userId, tossupId) });
});

export default router;
