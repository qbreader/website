import { sets } from './collections.js';

import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * Admins and the set's special users (`specialUsers`) have privileges for a set.
 * @param {ObjectId} setId
 * @param {ObjectId} userId
 * @returns {Promise<Boolean>}
 */
async function hasSetPrivileges (setId, userId) {
  if (!userId) {
    return false;
  }

  if (await isAdminById(userId)) {
    return true;
  }

  return !!await sets.findOne({ _id: setId, specialUsers: userId }, { projection: { _id: 1 } });
}

export default hasSetPrivileges;
