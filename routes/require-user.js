/** Rejects requests that aren't logged in. */
export default function requireUser (req, res, next) {
  if (!res.locals.userId) { return res.sendStatus(401); }
  next();
}
