import { accountInfo } from '../collections.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<Object | null>} the user without their password
 */
async function getUserById (userId) {
  return await accountInfo.users.findOne({ _id: userId }, { projection: { password: 0 } });
}

export default getUserById;
