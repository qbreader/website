import getUserById from '../../database/account-info/get-user-by-id.js';
import { checkToken, generateToken } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

  const user = await getUserById(userId);
  // the email may have been verified elsewhere since the token was issued
  req.session.token = generateToken(userId, user?.verifiedEmail);
  res.json({ user });
});

export default router;
