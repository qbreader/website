import { checkToken } from '../server/authentication.js';

/** Rejects requests that aren't logged in, and stores the user's id in `res.locals`. */
export default async function requireUser (req, res, next) {
  const userId = checkToken(req.session.token);
  if (!userId) {
    delete req.session;
    return res.sendStatus(401);
  }

  res.locals.userId = userId;
  next();
}
