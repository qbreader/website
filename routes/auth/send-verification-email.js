import { checkToken, sendVerificationEmail } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

  if (await sendVerificationEmail(userId)) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
