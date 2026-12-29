import getUserById from '../../database/account-info/users/get-user-by-id.js';
import { generateToken } from '../../server/authentication.js';
import requireUser from '../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.get('/', async (req, res) => {
  const { userId } = res.locals;

  const user = await getUserById(userId);
  // the email may have been verified elsewhere since the token was issued
  req.session.token = generateToken(userId, user?.verifiedEmail);
  res.json({ user });
});

export default router;
