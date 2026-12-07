import getUserId from '../../../database/account-info/get-user-id.js';
import { checkToken } from '../../../server/authentication.js';

/**
 * Rejects requests that aren't logged in, and stores the user's id and username in `res.locals`.
 */
export default async function requireUser (req, res, next) {
  const { username, token } = req.session;
  if (!checkToken(username, token)) {
    delete req.session;
    return res.sendStatus(401);
  }

  res.locals.userId = await getUserId(username);
  res.locals.username = username;
  next();
}
