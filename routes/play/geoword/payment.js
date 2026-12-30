import checkPayment from '../../../database/geoword/payments/check-payment.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res, next) => {
  const packetName = req.query.packetName;
  const paid = await checkPayment(packetName, res.locals.userId);

  if (paid) {
    return res.redirect(`/play/geoword/division/?packetName=${packetName}`);
  }

  next();
});

export default router;
