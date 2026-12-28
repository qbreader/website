import bonusRouter from './bonus/index.js';
import tossupRouter from './tossup/index.js';
import wrappedRouter from './wrapped.js';
import requireUser from '../../require-user.js';
import requireVerifiedEmail from '../../require-verified-email.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);
router.use(requireVerifiedEmail);

router.use((req, res, next) => {
  if (req.query.difficulties) {
    req.query.difficulties = req.query.difficulties
      .split(',')
      .map((difficulty) => parseInt(difficulty));
  }

  req.query.includeMultiplayer = !(req.query.includeMultiplayer === 'false');
  req.query.includeSingleplayer = !(req.query.includeSingleplayer === 'false');
  req.query.startDate = req.query.startDate ? new Date(req.query.startDate) : null;
  req.query.endDate = req.query.endDate ? new Date(req.query.endDate) : null;
  // note that isNaN(null) === true
  if (isNaN(req.query.startDate) || isNaN(req.query.endDate)) {
    res.sendStatus(400);
    return;
  }

  next();
});

router.use('/bonus', bonusRouter);
router.use('/tossup', tossupRouter);
router.use('/wrapped', wrappedRouter);

export default router;
