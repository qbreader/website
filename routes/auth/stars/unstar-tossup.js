import validate, { rules } from '../../validators/schema.js';
import unstarTossup from '../../../database/account-info/stars/unstar-tossup.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { userId } = res.locals;
  const { tossup_id: tossupId } = validate(req.body, { tossup_id: rules.objectId() });
  if (!tossupId) { return res.status(400).send('Invalid Tossup ID'); }
  await unstarTossup(userId, tossupId);
  res.sendStatus(200);
});

export default router;
