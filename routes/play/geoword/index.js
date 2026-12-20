import adminRouter from './admin.js';
import divisionRouter from './division.js';
import finishedMiddleware from './finished-middleware.js';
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

// only match pages under /packet and /results that do not have a '.' in the URL
router.use(/^\/(?:packet|results)(?:\/[^.]*)?$/, paidMiddleware, finishedMiddleware);

export default router;
