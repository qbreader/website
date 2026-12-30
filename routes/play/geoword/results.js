import paidMiddleware from './paid-middleware.js';
import hasPacketPrivileges from '../../../database/geoword/privileges/has-packet-privileges.js';
import getBuzzCount from '../../../database/geoword/buzzes/get-buzz-count.js';
import getQuestionCount from '../../../database/geoword/packets/get-question-count.js';

import { Router } from 'express';
const router = Router();

router.use(/^\/[^.]*$/, paidMiddleware);

// only match routes that do not have a '.' in the URL
router.use(/^\/[^.]*$/, async (req, res, next) => {
  const { packetName } = req.query;
  const { userId } = res.locals;

  const [privileged, buzzCount, questionCount] = await Promise.all([
    hasPacketPrivileges(packetName, userId),
    getBuzzCount(packetName, userId),
    getQuestionCount(packetName)
  ]);

  if (!privileged && buzzCount < questionCount) {
    return res.status(403).send('You must finish the game before viewing results.');
  }

  next();
});

export default router;
