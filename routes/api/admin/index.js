import clearReportsRouter from './clear-reports.js';
import deployRouter from './deploy.js';
import listReportsRouter from './list-reports.js';
import leaderboardRouter from './leaderboard.js';
import multiplayerRouter from './multiplayer/index.js';
import questionManagementRouter from './question-management/index.js';
import siteConfigRouter from './site-config.js';
import updateSubcategoryRouter from './update-subcategory.js';
import userManagementRouter from './user-management/index.js';

import isAdminById from '../../../database/account-info/is-admin-by-id.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.use(async (req, res, next) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    res.redirect('/geoword/login');
    return;
  }

  const admin = await isAdminById(userId);
  if (!admin) {
    res.status(403).redirect('/user/');
    return;
  }

  next();
});

router.use('/clear-reports', clearReportsRouter);
router.use('/deploy', deployRouter);
router.use('/list-reports', listReportsRouter);
router.use('/leaderboard', leaderboardRouter);
router.use('/multiplayer', multiplayerRouter);
router.use('/question-management', questionManagementRouter);
router.use('/site-config', siteConfigRouter);
router.use('/update-subcategory', updateSubcategoryRouter);
router.use('/user-management', userManagementRouter);

export default router;
