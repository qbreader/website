import hasPacketPrivileges from '../../../../database/geoword/privileges/has-packet-privileges.js';
import getBuzzCount from '../../../../database/geoword/buzzes/get-buzz-count.js';
import getQuestionCount from '../../../../database/geoword/packets/get-question-count.js';
import audioRouter from './audio.js';
import buzzpointsRouter from './buzzpoints.js';
import headToHeadRouter from './head-to-head/index.js';
import leaderboardRouter from './leaderboard.js';
import packetRouter from './packet.js';
import statsRouter from './stats.js';
import teamRouter from './team.js';
import teamLeaderboardRouter from './team-leaderboard.js';
import requirePayment from '../require-payment.js';
import requireUser from '../../../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);
router.use(requirePayment);

router.use(async (req, res, next) => {
  const { packetName } = req.query;
  const { userId } = res.locals;

  const [privileged, buzzCount, questionCount] = await Promise.all([
    hasPacketPrivileges(packetName, userId),
    getBuzzCount(packetName, userId),
    getQuestionCount(packetName)
  ]);

  if (!privileged && buzzCount < questionCount) {
    res.status(403).send('You must finish the game before viewing results.');
    return;
  }

  next();
});

router.use('/audio', audioRouter);
router.use('/buzzpoints', buzzpointsRouter);
router.use('/head-to-head', headToHeadRouter);
router.use('/leaderboard', leaderboardRouter);
router.use('/packet', packetRouter);
router.use('/stats', statsRouter);
router.use('/team', teamRouter);
router.use('/team-leaderboard', teamLeaderboardRouter);

export default router;
