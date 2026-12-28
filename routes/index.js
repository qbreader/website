import adminRouter from './admin.js';
import apiRouter from './api/index.js';
import authRouter from './auth/index.js';
import dbRouter from './db/index.js';
import homeRouter from './home.js';
import playRouter from './play/index.js';
import userRouter from './user/index.js';
import notFound from './not-found.js';
import redirectsRouter from './redirects.js';
import ssiMiddleware from './ssi-middleware.js';

import cors from 'cors';
import express, { Router } from 'express';
const router = Router();

// kept short because filenames don't change between deploys
const STATIC_MAX_AGE = '10m';

router.get('/*.scss', (req, res) => res.sendFile(req.url, { root: './scss' }));

router.use(redirectsRouter);

router.get('/health', (req, res) => res.sendStatus(200));

/**
 * Routes:
 */
router.use('/admin', adminRouter);
router.use('/api', cors(), apiRouter);
router.use('/auth', authRouter);
router.use('/db', dbRouter);
router.use('/', homeRouter);
router.use('/play', playRouter);
router.use('/user', userRouter);

router.use('/shared', express.static('shared', { maxAge: STATIC_MAX_AGE }));

router.use(ssiMiddleware);
router.use(express.static('client', { extensions: ['html'], maxAge: STATIC_MAX_AGE }));
// The font URL carries a content hash (?<hash>) that changes with each bootstrap-icons release, so it is safe to cache for a long time.
router.use('/bootstrap-icons', express.static('node_modules/bootstrap-icons', { maxAge: '30d' }));
router.use(express.static('node_modules'));

/**
 * 404 Error handler
 */
router.use(notFound);

export default router;
