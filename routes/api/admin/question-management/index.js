import packetRouter from './packet.js';
import setRouter from './set.js';
import uploadSetRouter from './upload-set.js';

import { Router } from 'express';

const router = Router();

router.use('/packet', packetRouter);
router.use('/set', setRouter);
router.use('/upload-set', uploadSetRouter);

export default router;
