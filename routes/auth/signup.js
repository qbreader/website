import { COOKIE_MAX_AGE } from '../../server/constants.js';
import getUser from '../../database/account-info/get-user.js';
import createUser from '../../database/account-info/create-user.js';
import validate, { rules } from '../validators/schema.js';
import { generateToken, saltAndHashPassword, sendVerificationEmail, validateEmail, validateUsername } from '../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const { email, password: plaintextPassword, username } = validate(req.body, {
    email: rules.string(),
    password: rules.string({ trim: false }),
    username: rules.string({ trim: false })
  });

  if (!validateUsername(username)) {
    // console.log(`/api/auth: SIGNUP: User ${username} failed to sign up. That username is invalid.`);
    res.sendStatus(400);
    return;
  }

  if (!plaintextPassword) { return res.sendStatus(400); }

  // return error if username already exists
  const results = await getUser(username);
  if (results) {
    // console.log(`/api/auth: SIGNUP: User ${username} failed to sign up. That username is taken.`);
    res.sendStatus(409);
    return;
  }

  if (email && !validateEmail(email)) {
    return res.sendStatus(400);
  }

  const password = await saltAndHashPassword(plaintextPassword);
  const { insertedId: userId } = await createUser(username, password, email);
  sendVerificationEmail(userId);

  // log the user in when they sign up
  const expires = Date.now() + COOKIE_MAX_AGE;
  req.session.username = username;
  req.session.token = generateToken(userId);
  req.session.expires = expires;
  // console.log(`/api/auth: SIGNUP: User ${username} successfully signed up.`);
  res.status(200).send(JSON.stringify({ expires }));
});

export default router;
