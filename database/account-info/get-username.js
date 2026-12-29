import { accountInfo } from '../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<String>}
 */
async function getUsername (userId) {
  if (accountInfo.idToUsername.has(String(userId))) {
    return accountInfo.idToUsername.get(String(userId));
  }

  const user = await accountInfo.users.findOne({ _id: userId });

  if (!user) {
    return null;
  }

  accountInfo.idToUsername.set(String(userId), user.username);
  return user.username;
}

export default getUsername;
