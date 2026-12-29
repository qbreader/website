import { validateUsername } from '../../../server/authentication.js';
import { users, usernameToId, idToUsername } from '../collections.js';
import getUserId from './get-user-id.js';

/**
 *
 * @param {ObjectId} userId
 * @param {Object} values -
 * @returns {Promise<boolean>}
 */
async function updateUser (userId, values) {
  const user = await users.findOne({ _id: userId });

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

    usernameToId.set(values.username, user._id);
    idToUsername.set(String(user._id), values.username);
    usernameToId.delete(oldUsername);
  }

  await users.updateOne({ _id: userId }, { $set: user });
  return true;
}

export default updateUser;
