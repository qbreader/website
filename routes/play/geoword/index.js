import getBuzzCount from '../../../database/geoword/get-buzz-count.js';
import getQuestionCount from '../../../database/geoword/get-question-count.js';
import hasPacketPrivileges from '../../../database/geoword/has-packet-privileges.js';
import adminRouter from './admin.js';
import divisionRouter from './division.js';
import gameRouter from './game.js';
import paidMiddleware from './paid-middleware.js';
import paymentRouter from './payment.js';
import setResultsRouter from './set-results.js';

import { Router } from 'express';

const router = Router();

router.use('/admin', adminRouter);
router.use('/division', divisionRouter);
router.use('/game', gameRouter);
router.use('/payment', paymentRouter);
router.use('/set-results', setResultsRouter);

// only match routes that do not have a '.' in the URL
const gatedPages = /^\/(?:packet|results)(?:\/[^.]*)?$/;

router.use(gatedPages, paidMiddleware);

router.use(gatedPages, async (req, res, next) => {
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
