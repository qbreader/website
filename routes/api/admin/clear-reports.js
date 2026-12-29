import validate, { rules } from '../../validators/schema.js';
import clearReports from '../../../database/qbreader/admin/clear-reports.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { _id, type } = validate(req.body, { _id: rules.objectId(), type: rules.string() });
  if (!_id) { return res.status(400).send('Invalid ID'); }
  const result = await clearReports(_id, type);
  res.sendStatus(result.modifiedCount > 0 ? 200 : 500);
});

export default router;
