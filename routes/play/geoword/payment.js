import checkPayment from '../../../database/geoword/check-payment.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res, next) => {
  const packetName = req.query.packetName;
  const userId = checkToken(req.session.username, req.session.token);
  const paid = await checkPayment(packetName, userId);

  if (paid) {
    return res.redirect(`/play/geoword/division/?packetName=${packetName}`);
  }

  next();
});

export default router;
