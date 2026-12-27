import recordBonusRouter from './record-bonus.js';
import recordTossupRouter from './record-tossup.js';

import requireUser from '../../require-user.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.use((req, res, next) => {
  if (!checkToken(req.session.token, true)) {
    res.sendStatus(403);
    return;
  }

  next();
});

router.use('/record-bonus', recordBonusRouter);
router.use('/record-tossup', recordTossupRouter);

export default router;
