import { generateResetToken, verifyResetPasswordLink } from '../../server/authentication.js';

import { Router } from 'express';
import { ObjectId } from 'mongodb';

const router = Router();

router.get('/', async (req, res) => {
  const { user_id: userId, token } = req.query;
  const verified = verifyResetPasswordLink(userId, token);
  if (verified) {
    req.session.resetToken = await generateResetToken(new ObjectId(userId));
    res.redirect('/user/reset-password');
  } else {
    res.redirect('/user/verify-failed');
  }
});

export default router;
