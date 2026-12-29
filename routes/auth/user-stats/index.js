import bonusRouter from './bonus/index.js';
import tossupRouter from './tossup/index.js';
import wrappedRouter from './wrapped.js';
import requireUser from '../../require-user.js';
import requireVerifiedEmail from '../../require-verified-email.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);
router.use(requireVerifiedEmail);

router.use((req, res, next) => {
  const filters = validate(req.query, {
    difficulties: rules.array.difficulties,
    endDate: rules.string(),
    includeMultiplayer: rules.boolean({ defaultValue: true }),
    includeSingleplayer: rules.boolean({ defaultValue: true }),
    setName: rules.string(),
    startDate: rules.string()
  });
  filters.startDate = filters.startDate ? new Date(filters.startDate) : null;
  filters.endDate = filters.endDate ? new Date(filters.endDate) : null;
  // note that isNaN(null) === false
  if (isNaN(filters.startDate) || isNaN(filters.endDate)) { return res.sendStatus(400); }

  res.locals.statsFilters = filters;
  next();
});

router.use('/bonus', bonusRouter);
router.use('/tossup', tossupRouter);
router.use('/wrapped', wrappedRouter);

export default router;
