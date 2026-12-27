import getUserById from '../../database/account-info/get-user-by-id.js';
import { checkToken } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

  const user = await getUserById(userId);
  res.json({ user });
});

export default router;
