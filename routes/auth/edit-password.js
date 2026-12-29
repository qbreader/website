import { COOKIE_MAX_AGE } from '../../server/constants.js';
import getUserField from '../../database/account-info/users/get-user-field.js';
import { checkPassword, updatePassword, generateToken } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';
import requireUser from '../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.post('/', async (req, res) => {
  const { userId } = res.locals;

  const { newPassword, oldPassword } = validate(req.body, {
    newPassword: rules.string({ trim: false }),
    oldPassword: rules.string({ trim: false })
  });
  if (!newPassword) { return res.sendStatus(400); }

  if (!(await checkPassword(userId, oldPassword))) {
    res.sendStatus(403);
    return;
  }

  await updatePassword(userId, newPassword);

  const expires = Date.now() + COOKIE_MAX_AGE;
  const verifiedEmail = await getUserField(userId, 'verifiedEmail');
  req.session.token = generateToken(userId, verifiedEmail);
  req.session.expires = expires;
  res.status(200).send(JSON.stringify({ expires }));
});

export default router;
