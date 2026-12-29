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

router.get('/', redirectIfLoggedOut);
router.get('/edit-profile', redirectIfLoggedOut);
router.get('/edit-password', redirectIfLoggedOut);
router.get('/stars/bonuses', redirectIfLoggedOut);
router.get('/stars/tossups', redirectIfLoggedOut);
router.get('/stats/bonus/', redirectIfLoggedOut);
router.get('/stats/bonus/graph', redirectIfLoggedOut);
router.get('/stats/tossup/', redirectIfLoggedOut);
router.get('/stats/tossup/graph', redirectIfLoggedOut);
router.use('/wrapped', wrappedRouter);

export default router;
