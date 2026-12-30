import { users } from '../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @param {string} field
 * @returns {Promise<any | null>}
 */
async function getUserField (userId, field) {
  const user = await users.findOne({ _id: userId });
  return user ? user[field] : null;
}

export default getUserField;
