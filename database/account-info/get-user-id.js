import { accountInfo } from '../collections.js';

/**
 * Get the user ID of the user with the given username.
 * @param {String} username
 * @returns {Promise<ObjectId | null>} The user ID of the user with the given username, or null if it doesn't exist.
 */
async function getUserId (username) {
  if (accountInfo.usernameToId.has(username)) {
    return accountInfo.usernameToId.get(username);
  }

  const user = await accountInfo.users.findOne({ username });

  if (!user) {
    return null;
  }

  accountInfo.usernameToId.set(username, user._id);
  return user._id;
}

export default getUserId;
