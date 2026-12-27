import getUsername from '../../database/account-info/get-username.js';
import { checkToken } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { token, expires } = req.session;
  const userId = checkToken(req.session.username, token);
  const username = userId && await getUsername(userId);
  if (!username) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

  res.json({ username, expires });
});

export default router;
