import validate, { rules } from '../validators/schema.js';
import validateCategoryBundle from '../validators/category-bundle.js';
import getRandomTossups from '../../database/qbreader/questions/get-random-tossups.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const options = validate(req.query, {
    difficulties: rules.array.difficulties,
    maxYear: rules.int.maxYear,
    minYear: rules.int.minYear,
    number: rules.int.number,
    powermarkOnly: rules.boolean.powermarkOnly,
    standardOnly: rules.boolean.standardOnly
  });
  const { alternateSubcategories, categories, subcategories } = validateCategoryBundle({ ...req.query });

  const tossups = await getRandomTossups({ ...options, alternateSubcategories, categories, subcategories });

  if (tossups.length === 0) {
    res.status(404);
  }

  res.json({ tossups });
});

export default router;
