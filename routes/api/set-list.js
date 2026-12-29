import validate, { rules } from '../validators/schema.js';
import getSetList from '../../database/qbreader/get-set-list.js';
import getSetMetadata from '../../database/qbreader/set-metadata-list.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { expand, includeCounts, limit } = validate(req.query, {
    expand: rules.boolean.expand,
    includeCounts: rules.boolean.includeCounts,
    limit: rules.int({ defaultValue: 10000, lowerBound: 1 })
  });
  const setList = expand ? await getSetMetadata({ includeCounts, limit }) : await getSetList();
  return res.json({ setList });
});

export default router;
