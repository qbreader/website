import clearReportsRouter from './clear-reports.js';
import deployRouter from './deploy.js';
import ipBansRouter from './ip-bans.js';
import listReportsRouter from './list-reports.js';
import leaderboardRouter from './leaderboard.js';
import multiplayerRouter from './multiplayer/index.js';
import questionManagementRouter from './question-management/index.js';
import siteConfigRouter from './site-config.js';
import updateSubcategoryRouter from './update-subcategory.js';
import userManagementRouter from './user-management/index.js';
import isAdminById from '../../../database/account-info/users/is-admin-by-id.js';
import requireUser from '../../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.use(async (req, res, next) => {
  const admin = await isAdminById(res.locals.userId);
  if (!admin) {
    res.status(403).redirect('/user/');
    return;
  }

  next();
});

router.use('/clear-reports', clearReportsRouter);
router.use('/deploy', deployRouter);
router.use('/ip-bans', ipBansRouter);
router.use('/list-reports', listReportsRouter);
router.use('/leaderboard', leaderboardRouter);
router.use('/multiplayer', multiplayerRouter);
router.use('/question-management', questionManagementRouter);
router.use('/site-config', siteConfigRouter);
router.use('/update-subcategory', updateSubcategoryRouter);
router.use('/user-management', userManagementRouter);

export default router;
