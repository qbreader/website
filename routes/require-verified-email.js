import getUserField from '../database/account-info/users/get-user-field.js';

/** Rejects users without a verified email. Runs after `requireUser`. */
export default async function requireVerifiedEmail (req, res, next) {
  // the database, since the login token can be older than the verification
  const verifiedEmail = await getUserField(res.locals.userId, 'verifiedEmail');
  if (!verifiedEmail) { return res.sendStatus(403); }
  next();
}
