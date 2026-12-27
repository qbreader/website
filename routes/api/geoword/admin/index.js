import activeRouter from './active.js';
import audioRouter from './audio.js';
import buzzesRouter from './buzzes.js';
import categoryStatsRouter from './category-stats.js';
import compareRouter from './compare.js';
import invoiceRouter from './invoice.js';
import leaderboardRouter from './leaderboard.js';
import paymentsListRouter from './payment-list.js';
import overrideBuzzRouter from './override-buzz.js';
import packetInfoRouter from './packet-info.js';
import packetListRouter from './packet-list.js';
import playerListRouter from './player-list.js';
import protestsRouter from './protests.js';
import publishedRouter from './published.js';
import recordPaymentrouter from './record-payment.js';
import resolveProtestRouter from './resolve-protest.js';
import revertOverrideRouter from './revert-override.js';
import scoringRouter from './scoring.js';
import setBuzzesRouter from './set-buzzes.js';
import statsRouter from './stats.js';
import teamListRouter from './team-list.js';
import teamRouter from './team.js';
import teamsEnabledRouter from './teams-enabled.js';
import usersRouter from './users.js';
import requireUser from '../../../require-user.js';

import hasAnyPacketPrivileges from '../../../../database/geoword/has-any-packet-privileges.js';
import hasPacketPrivileges from '../../../../database/geoword/has-packet-privileges.js';

import { Router } from 'express';

const router = Router();

const PACKETLESS_PATHS = ['/packet-list', '/set-buzzes'];

router.use(requireUser);

router.use(async (req, res, next) => {
  const { userId } = res.locals;
  const queryPacketName = req.query.packetName;
  const bodyPacketName = req.method === 'GET' ? undefined : req.body?.packetName;
  const packetName = queryPacketName ?? bodyPacketName;

  // routes read either source, so what is checked here must be what they read
  const conflicting = queryPacketName !== undefined && bodyPacketName !== undefined && queryPacketName !== bodyPacketName;
  if (conflicting || (packetName !== undefined && typeof packetName !== 'string')) {
    return res.sendStatus(400);
  }

  if (packetName === undefined && !PACKETLESS_PATHS.includes(req.path)) {
    return res.sendStatus(400);
  }

  const allowed = packetName === undefined
    ? await hasAnyPacketPrivileges(userId)
    : await hasPacketPrivileges(packetName, userId);

  if (!allowed) {
    return res.sendStatus(403);
  }

  next();
});

router.use('/active', activeRouter);
router.use('/audio', audioRouter);
router.use('/buzzes', buzzesRouter);
router.use('/category-stats', categoryStatsRouter);
router.use('/compare', compareRouter);
router.use('/invoice', invoiceRouter);
router.use('/leaderboard', leaderboardRouter);
router.use('/override-buzz', overrideBuzzRouter);
router.use('/packet-info', packetInfoRouter);
router.use('/packet-list', packetListRouter);
router.use('/payment-list', paymentsListRouter);
router.use('/player-list', playerListRouter);
router.use('/protests', protestsRouter);
router.use('/published', publishedRouter);
router.use('/record-payment', recordPaymentrouter);
router.use('/resolve-protest', resolveProtestRouter);
router.use('/revert-override', revertOverrideRouter);
router.use('/scoring', scoringRouter);
router.use('/set-buzzes', setBuzzesRouter);
router.use('/stats', statsRouter);
router.use('/team', teamRouter);
router.use('/team-list', teamListRouter);
router.use('/teams-enabled', teamsEnabledRouter);
router.use('/users', usersRouter);

export default router;
