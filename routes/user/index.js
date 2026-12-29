import wrappedRouter from './wrapped.js';
import redirectIfLoggedOut from '../redirect-if-logged-out.js';

import { Router } from 'express';
const router = Router();

router.get('/login', (req, res, next) => {
  // don't show login page if you're already logged in
  if (res.locals.userId) {
    return res.redirect('/user/');
  }
  next();
});

router.get(['/', '/edit-password', '/edit-profile'], redirectIfLoggedOut);
router.use(['/stars', '/stats'], redirectIfLoggedOut);
router.use('/wrapped', wrappedRouter);

export default router;
