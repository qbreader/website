import { sendVerificationEmail } from '../../server/authentication.js';
import requireUser from '../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.get('/', async (req, res) => {
  const { userId } = res.locals;

  if (await sendVerificationEmail(userId)) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
