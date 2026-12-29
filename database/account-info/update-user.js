import { validateUsername } from '../../server/authentication.js';
import { accountInfo } from '../collections.js';
import getUserId from './get-user-id.js';

/**
 *
 * @param {ObjectId} userId
 * @param {Object} values -
 * @returns {Promise<boolean>}
 */
async function updateUser (userId, values) {
  const user = await accountInfo.users.findOne({ _id: userId });

  if (!user) {
    return false;
  }

  const oldUsername = user.username;

  if (values.email !== undefined && values.email !== user.email) {
    values.verifiedEmail = false;
  }

  for (const field of ['username', 'password', 'email', 'verifiedEmail']) {
    if (Object.prototype.hasOwnProperty.call(values, field)) {
      user[field] = values[field];
    }
  }

  if (values.username && values.username !== oldUsername) {
    if (await getUserId(values.username)) {
      return false;
    }

    if (!validateUsername(values.username)) {
      return false;
    }

    accountInfo.usernameToId.set(values.username, user._id);
    accountInfo.idToUsername.set(String(user._id), values.username);
    accountInfo.usernameToId.delete(oldUsername);
  }

  await accountInfo.users.updateOne({ _id: userId }, { $set: user });
  return true;
}

export default updateUser;
