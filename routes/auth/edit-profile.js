import updateUser from '../../database/account-info/update-user.js';
import { checkToken } from '../../server/authentication.js';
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

  const { email, username: newUsername } = validate(req.body, {
    email: rules.string(),
    username: rules.string({ trim: false })
  });
  if (!newUsername) { return res.sendStatus(400); }

  // log out user
  req.session = null;

  if (await updateUser(userId, { ...(email && { email }), username: newUsername })) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
