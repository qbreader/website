import { geoword } from '../collections.js';
import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<string[]>} the names of every set for an admin, otherwise of the sets that list the user as a special user
 */
async function getManagedSetList (userId) {
  const setList = await geoword.sets.find(
    (await isAdminById(userId)) ? {} : { specialUsers: userId },
    { projection: { _id: 0, name: 1 }, sort: { order: 1, name: 1 }, collation: { locale: 'en', numericOrdering: true } }
  ).toArray();

  return setList.map(({ name }) => name);
}

export default getManagedSetList;
