import validate, { rules } from '../validators/schema.js';
import validateCategoryBundle from '../validators/category-bundle.js';
import { MAX_QUERY_RETURN_LENGTH, MAX_YEAR, MIN_YEAR } from '../../shared/constants.js';
import getQuery from '../../database/qbreader/questions/get-query.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const options = validate(req.query, {
    bonusPagination: rules.int.bonusPagination,
    caseSensitive: rules.boolean.caseSensitive,
    difficulties: rules.array.difficulties,
    exactPhrase: rules.boolean.exactPhrase,
    ignoreWordOrder: rules.boolean.ignoreWordOrder,
    maxReturnLength: rules.int.maxReturnLength,
    maxYear: rules.int.maxYear,
    minYear: rules.int({ defaultValue: MIN_YEAR, lowerBound: MIN_YEAR, upperBound: MAX_YEAR }),
    powermarkOnly: rules.boolean.powermarkOnly,
    queryString: rules.string.queryString,
    q: rules.alias('queryString'),
    questionType: rules.enum.questionType,
    randomize: rules.boolean.randomize,
    regex: rules.boolean.regex,
    searchType: rules.enum.searchType,
    setName: rules.string(),
    tossupPagination: rules.int.tossupPagination
  });
  const { alternateSubcategories, categories, subcategories } = validateCategoryBundle({ ...req.query });
  Object.assign(options, { alternateSubcategories, categories, subcategories });

  if (options.setName) {
    options.setName = options.setName.split(',').map(s => s.trim());
  }

  const maxPagination = Math.floor(MAX_QUERY_RETURN_LENGTH / options.maxReturnLength);

  // upper bound pagination by maxPagination
  options.tossupPagination = Math.min(options.tossupPagination, maxPagination);
  options.bonusPagination = Math.min(options.bonusPagination, maxPagination);

  try {
    const queryResult = await getQuery(options);
    res.json(queryResult);
  } catch (error) {
    switch (error.message) {
      case 'Invalid question type specified.':
        res.status(400).send('Invalid question type specified.');
        return;
      case 'Invalid search type specified.':
        res.status(400).send('Invalid search type specified.');
        return;
      case 'Query timed out.':
        res.status(400).send('Query timed out. Try a simpler search or add more filters.');
        return;
      default:
        console.log(error);
        res.sendStatus(500);
    }
  }
});

export default router;
