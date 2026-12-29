import { geoword } from '../collections.js';

/**
 * @param {String} setName
 * @returns {Promise<{ _id: ObjectId, name: string } | null>}
 */
async function getSet (setName) {
  return await geoword.sets.findOne({ name: setName });
}

export default getSet;
