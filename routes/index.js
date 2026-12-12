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

router.use('/shared', express.static('shared'));

router.use(ssiMiddleware);
router.use(express.static('client', { extensions: ['html'] }));
router.use(express.static('node_modules'));

/**
 * 404 Error handler
 */
router.use(notFound);

export default router;
