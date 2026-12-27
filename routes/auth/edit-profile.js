import updateUser from '../../database/account-info/update-user.js';
import { checkToken } from '../../server/authentication.js';
import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    delete req.session;
    res.sendStatus(401);
    return;
  }

  const { email, username } = validate(req.body, {
    email: rules.string(),
    username: rules.string({ trim: false })
  });
  if (!username) { return res.sendStatus(400); }

  // log out user
  req.session = null;

  if (await updateUser(userId, { ...(email && { email }), username })) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
