import { checkToken } from '../server/authentication.js';

export default function loadUserId (req, res, next) {
  const userId = checkToken(req.session.token);
  if (userId) { res.locals.userId = userId; }
  next();
}
