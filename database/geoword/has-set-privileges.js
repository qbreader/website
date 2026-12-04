import { sets } from './collections.js';
import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * @param {object} params
 * @param {ObjectId} params.setId
 * @param {ObjectId} params.userId
 * @returns {Promise<Boolean>} whether the user is an admin or one of the set's special users
 */
async function hasSetPrivileges ({ setId, userId }) {
  if (!userId) { return false; }
  if (await isAdminById(userId)) { return true; }
  return !!await sets.findOne({ _id: setId, specialUsers: userId }, { projection: { _id: 1 } });
}

export default hasSetPrivileges;
