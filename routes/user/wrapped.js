import getPageSecurely from './get-page-securely.js';
import notFound from '../not-found.js';
import { isWrappedSeason } from '../../shared/stats-time.js';

import { Router } from 'express';

const router = Router();

router.use((req, res, next) => isWrappedSeason() ? next() : notFound(req, res));
router.get('/', getPageSecurely);

export default router;
