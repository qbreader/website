import { users } from './collections.js';

/**
 *
 * @param {ObjectId} userId
 * @param {String} [email] - if given, verify only if this is still the user's email
 * @returns {Promise<Result>}
 */
async function verifyEmail (userId, email) {
  return await users.updateOne(
    { _id: userId, ...(email && { email }) },
    { $set: { verifiedEmail: true } }
  );
}

export default verifyEmail;
