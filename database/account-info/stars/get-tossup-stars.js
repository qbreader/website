import getTossupIds from './get-ids-tossup.js';
import { qbreader } from '../../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<types.Tossup[]>}
 */
export default async function getTossupStars (userId) {
  const tossupIds = await getTossupIds(userId);
  return await qbreader.tossups.find(
    { _id: { $in: tossupIds } },
    { $addFields: { insertTime: { $toDate: '$_id' } } },
    { $sort: { insertTime: -1 } }
  ).toArray();
}
