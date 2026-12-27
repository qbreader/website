import { updatePassword } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';
import { ObjectId } from 'mongodb';

const router = Router();

router.post('/', async (req, res) => {
  let { user_id: userId, verifyResetPassword } = req.session;
  try { userId = new ObjectId(userId); } catch (e) { return res.sendStatus(400); }
  if (!verifyResetPassword) {
    res.sendStatus(401);
    return;
  }

  const { password } = validate(req.body, { password: rules.string({ trim: false }) });
  if (!password) { return res.sendStatus(400); }

  await updatePassword(userId, password);
  req.session = null;
  res.redirect(200, '/user/login');
});

export default router;
