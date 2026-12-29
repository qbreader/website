import playersRouter from './players.js';
import teamsRouter from './teams.js';

import { Router } from 'express';

const router = Router();

router.use('/players', playersRouter);
router.use('/teams', teamsRouter);

export default router;
