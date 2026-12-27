import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';
const router = Router();

router.use((req, res, next) => {
  if (!checkToken(req.session.token)) {
    delete req.session;
    return res.redirect('/play/geoword/login');
  }

  next();
});

export default router;
