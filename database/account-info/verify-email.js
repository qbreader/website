import { accountInfo } from '../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @param {String} email - verify only if this is still the user's email
 * @returns {Promise<Result>}
 */
async function verifyEmail (userId, email) {
  return await accountInfo.users.updateOne(
    { _id: userId, email },
    { $set: { verifiedEmail: true } }
  );
}

export default verifyEmail;
