import { sendResetPasswordEmail } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';
import rateLimit from 'express-rate-limit';

const router = Router();
const limitOptions = {
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false
};
const querySchema = { username: rules.string({ trim: false }) };

router.use(rateLimit(limitOptions));
router.use(rateLimit({
  ...limitOptions,
  keyGenerator: (req) => validate(req.query, querySchema).username
}));

router.get('/', async (req, res) => {
  const { username } = validate(req.query, querySchema);
  await sendResetPasswordEmail(username);
  res.redirect(200, '/');
});

export default router;
