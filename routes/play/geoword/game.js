import paidMiddleware from './paid-middleware.js';
import getDivisionChoice from '../../../database/geoword/play/get-division-choice.js';
import hasFinishedPacket from '../../../database/geoword/buzzes/has-finished-packet.js';

import { Router } from 'express';
const router = Router();

router.use(/^\/[^.]*$/, paidMiddleware);

router.get('/', async (req, res, next) => {
  const packetName = req.query.packetName;
  const { userId } = res.locals;
  const divisionChoice = await getDivisionChoice(packetName, userId);

  if (!divisionChoice) {
    return res.redirect(`/play/geoword/division/?packetName=${packetName}`);
  }

  if (await hasFinishedPacket({ packetName, userId })) {
    return res.redirect(`/play/geoword/results/?packetName=${packetName}`);
  }

  next();
});

export default router;
