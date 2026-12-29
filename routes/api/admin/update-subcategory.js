import validate, { rules } from '../../validators/schema.js';
import updateSubcategory from '../../../database/qbreader/admin/update-subcategory.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { _id, type, subcategory, alternate_subcategory: alternateSubcategory } = validate(req.body, {
    _id: rules.objectId(),
    type: rules.string(),
    subcategory: rules.string(),
    alternate_subcategory: rules.string()
  });
  if (!_id) { return res.status(400).send('Invalid ID'); }
  const result = await updateSubcategory(_id, type, subcategory, alternateSubcategory);

  if (result) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
