import recordBonusRouter from './record-bonus.js';
import recordSoloTossupRouter from './record-solo-tossup.js';
import recordTossupRouter from './record-tossup.js';
import requireUser from '../../require-user.js';
import requireVerifiedEmail from '../../require-verified-email.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.use(requireVerifiedEmail);

router.use('/record-bonus', recordBonusRouter);
router.use('/record-solo-tossup', recordSoloTossupRouter);
router.use('/record-tossup', recordTossupRouter);

export default router;
