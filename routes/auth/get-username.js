import getUsername from '../../database/account-info/users/get-username.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const username = userId && await getUsername(userId);
  if (!username) { return res.json({ username: null }); }

  return res.json({ username, expires: req.session.expires });
});

export default router;
