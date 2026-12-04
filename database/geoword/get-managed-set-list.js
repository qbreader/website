import { sets } from './collections.js';

import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<string[]>} the names of every set for an admin, otherwise of the sets that list the user as a special user
 */
async function getManagedSetList (userId) {
  const filter = (await isAdminById(userId)) ? {} : { specialUsers: userId };

  const setList = await sets.find(
    filter,
    { projection: { _id: 0, name: 1 }, sort: { order: 1, name: 1 }, collation: { locale: 'en', numericOrdering: true } }
  ).toArray();

  return setList.map(({ name }) => name);
}

export default getManagedSetList;
