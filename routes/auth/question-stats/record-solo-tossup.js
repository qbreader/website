import recordSoloTossupData from '../../../database/account-info/question-stats/record-solo-tossup-data.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const { _id, dead } = validate(req.body, {
    _id: rules.objectId._id,
    dead: rules.boolean({ trueValue: true })
  });
  if (!_id) { return res.status(400).send('Invalid parameters'); }
  const results = await recordSoloTossupData(res.locals.userId, { _id, dead });
  return res.json(results);
});

export default router;
