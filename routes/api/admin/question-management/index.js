import packetRouter from './packet.js';
import setRouter from './set.js';
import uploadPacketRouter from './upload-packet.js';

import { Router } from 'express';

const router = Router();

router.use('/packet', packetRouter);
router.use('/set', setRouter);
router.use('/upload-packet', uploadPacketRouter);

export default router;
