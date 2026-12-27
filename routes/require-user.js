import { checkToken } from '../server/authentication.js';

/** Rejects requests that aren't logged in, and stores the user's id in `res.locals`. */
export default async function requireUser (req, res, next) {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    return res.sendStatus(401);
  }

  res.locals.userId = userId;
  next();
}
