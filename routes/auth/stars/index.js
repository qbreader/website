import clearRouter from './clear.js';
import idsRouter from './ids.js';
import isStarredRouter from './is-starred.js';
import listRouter from './list.js';
import starRouter from './star.js';
import unstarRouter from './unstar.js';
import requireUser from '../../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.use(clearRouter);
router.use(idsRouter);
router.use(isStarredRouter);
router.use(listRouter);
router.use(starRouter);
router.use(unstarRouter);

export default router;
