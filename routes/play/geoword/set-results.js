import { Router } from 'express';
const router = Router();

router.use((req, res, next) => {
  if (!res.locals.userId) { return res.redirect('/play/geoword/login'); }

  next();
});

export default router;
