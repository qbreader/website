import isAdminById from '../database/account-info/users/is-admin-by-id.js';
import redirectIfLoggedOut from './redirect-if-logged-out.js';

import { Router } from 'express';

const router = Router();

router.use(redirectIfLoggedOut);

router.use(async (req, res, next) => {
  const admin = await isAdminById(res.locals.userId);
  if (!admin) {
    return res.redirect('/user/login');
  }

  next();
});

export default router;
