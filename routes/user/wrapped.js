import redirectIfLoggedOut from '../redirect-if-logged-out.js';
import notFound from '../not-found.js';
import { isWrappedSeason } from '../../shared/stats-time.js';

import { Router } from 'express';

const router = Router();

router.use((req, res, next) => isWrappedSeason() ? next() : notFound(req, res));
router.get('/', redirectIfLoggedOut);

export default router;
