import searchUsers from '../../../../database/account-info/search-users.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { queryString, regex } = validate(req.query, {
    queryString: rules.string.queryString,
    q: rules.alias('queryString'),
    regex: rules.boolean.regex
  });

  if (!queryString) {
    return res.status(400).send('Missing query');
  }

  try {
    const users = await searchUsers({ query: queryString, regex });
    return res.json({ users });
  } catch (error) {
    // MongoDB rejects invalid regular expressions with an error.
    if (regex && error?.codeName === 'BadValue') {
      return res.status(400).send('Invalid regular expression');
    }
    throw error;
  }
});

export default router;
