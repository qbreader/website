import isAdminById from '../database/account-info/is-admin-by-id.js';
import { checkToken } from '../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.use(async (req, res, next) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    return res.redirect('/user/login?' + encodeURIComponent(req.originalUrl));
  }

  const admin = await isAdminById(userId);
  if (!admin) {
    return res.redirect('/user/login');
  }

  next();
});

export default router;
