import checkPayment from '../../../../database/geoword/check-payment.js';

import requireUser from '../../../require-user.js';
import playRouter from './play/index.js';
import resultsRouter from './results/index.js';

import { Router } from 'express';

const router = Router();

/**
 * All routes in this folder require payment or authentication.
 * It expects a packetName query parameter to be passed.
 */
router.use(requireUser);

router.use(async (req, res, next) => {
  const paid = await checkPayment(req.query.packetName, res.locals.userId);
  if (!paid) {
    return res.status(403).send('Payment required');
  }

  next();
});

router.use('/play', playRouter);
router.use('/results', resultsRouter);

export default router;
