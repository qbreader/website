import getUsername from '../../database/account-info/get-username.js';
import { checkToken } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { token, expires } = req.session;
  const userId = checkToken(token);
  const username = userId && await getUsername(userId);
  if (!username) {
    delete req.session;
    return res.json({ username: null });
  }

  return res.json({ username, expires });
});

export default router;
