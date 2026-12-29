import { soloTossupData } from '../collections.js';

/**
 * @param {ObjectId} userId
 * @param {Object} data
 * @param {ObjectId} data._id - the tossup id
 * @param {boolean} data.dead - whether the tossup was read in full and nobody got it
 */
export default async function recordSoloTossupData (userId, { _id, dead }) {
  return await soloTossupData.insertOne({ created: new Date(), dead, tossup_id: _id, user_id: userId });
}
