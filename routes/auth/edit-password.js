import { COOKIE_MAX_AGE } from '../../server/constants.js';
import getUserField from '../../database/account-info/get-user-field.js';
import { checkToken, checkPassword, updatePassword, generateToken } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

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
  req.session.username = username;
  req.session.token = generateToken(userId, verifiedEmail);
  req.session.expires = expires;
  res.status(200).send(JSON.stringify({ expires }));
});

export default router;
