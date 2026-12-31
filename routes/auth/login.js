import { COOKIE_MAX_AGE } from '../../server/constants.js';
import getUserId from '../../database/account-info/users/get-user-id.js';
import getUserField from '../../database/account-info/users/get-user-field.js';
import { checkPassword, generateToken } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';
import rateLimit from 'express-rate-limit';

const router = Router();
router.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 failed logins per window
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false
}));

router.post('/', async (req, res) => {
  const { password, username } = validate(req.body, {
    password: rules.string({ trim: false }),
    username: rules.string({ trim: false })
  });

  const userId = await getUserId(username);
  if (!userId || !(await checkPassword(userId, password))) { return res.sendStatus(401); }

  const expires = Date.now() + COOKIE_MAX_AGE;
  const verifiedEmail = await getUserField(userId, 'verifiedEmail');
  req.session.token = generateToken(userId, verifiedEmail);
  req.session.expires = expires;
  return res.status(200).send(JSON.stringify({ expires }));
});

export default router;
