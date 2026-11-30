import { sets } from './collections.js';

import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<Array<{ name: string }>>} every set for an admin, otherwise the sets that list the user as a special user
 */
async function getManagedSetList (userId) {
  const filter = (await isAdminById(userId)) ? {} : { specialUsers: userId };

  return await sets.find(
    filter,
    { projection: { _id: 0, name: 1 }, sort: { order: 1, name: 1 }, collation: { locale: 'en', numericOrdering: true } }
  ).toArray();
}

export default getManagedSetList;
