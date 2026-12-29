import validate, { rules } from '../validators/schema.js';
import validateCategoryBundle from '../validators/category-bundle.js';
import getRandomBonuses from '../../database/qbreader/questions/get-random-bonuses.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const options = validate(req.query, {
    bonusLength: rules.int.bonusLength,
    difficulties: rules.array.difficulties,
    maxYear: rules.int.maxYear,
    minYear: rules.int.minYear,
    number: rules.int.number,
    standardOnly: rules.boolean.standardOnly
  });
  const { alternateSubcategories, categories, subcategories } = validateCategoryBundle({ ...req.query });

  const bonuses = await getRandomBonuses({ ...options, alternateSubcategories, categories, subcategories });

  if (bonuses.length === 0) {
    res.status(404);
  }

  res.json({ bonuses });
});

export default router;
