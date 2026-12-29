import getBonusIds from './get-ids-bonus.js';
import { qbreader } from '../../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<types.Bonus[]>}
 */
export default async function getBonusStars (userId) {
  const bonusIds = await getBonusIds(userId);
  return await qbreader.bonuses.find(
    { _id: { $in: bonusIds } },
    { $addFields: { insertTime: { $toDate: '$_id' } } },
    { $sort: { insertTime: -1 } }
  ).toArray();
}
