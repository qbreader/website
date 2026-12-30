import updateUser from '../../database/account-info/users/update-user.js';
import validate, { rules } from '../validators/schema.js';
import requireUser from '../require-user.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

router.post('/', async (req, res) => {
  const { userId } = res.locals;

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
