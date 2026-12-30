import paidMiddleware from './paid-middleware.js';
import hasPacketPrivileges from '../../../database/geoword/privileges/has-packet-privileges.js';
import hasFinishedPacket from '../../../database/geoword/buzzes/has-finished-packet.js';

import { Router } from 'express';
const router = Router();

router.use(/^\/[^.]*$/, paidMiddleware);

// only match routes that do not have a '.' in the URL
router.use(/^\/[^.]*$/, async (req, res, next) => {
  const { packetName } = req.query;
  const { userId } = res.locals;

  const [privileged, finished] = await Promise.all([
    hasPacketPrivileges(packetName, userId),
    hasFinishedPacket({ packetName, userId })
  ]);

  if (!privileged && !finished) {
    return res.status(403).send('You must finish the game before viewing results.');
  }

  next();
});

export default router;
