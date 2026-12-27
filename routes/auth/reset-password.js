import { checkResetToken, updatePassword } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const userId = await checkResetToken(req.session.resetToken);
  if (!userId) { return res.sendStatus(401); }

  const { password } = validate(req.body, { password: rules.string({ trim: false }) });
  if (!password) { return res.sendStatus(400); }

  await updatePassword(userId, password);
  req.session = null;
  res.redirect(200, '/user/login');
});

export default router;
