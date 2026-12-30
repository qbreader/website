import { idToUsername, users } from '../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<String>}
 */
async function getUsername (userId) {
  if (idToUsername.has(String(userId))) {
    return idToUsername.get(String(userId));
  }

  const user = await users.findOne({ _id: userId });

  if (!user) {
    return null;
  }

  idToUsername.set(String(userId), user.username);
  return user.username;
}

export default getUsername;
