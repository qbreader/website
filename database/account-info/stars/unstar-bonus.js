import { accountInfo } from '../../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @param {ObjectId} bonusId
 * @returns {Promise<number>} - the number of bonus star documents deleted
 */
async function unstarBonus (userId, bonusId) {
  const { deletedCount } = await accountInfo.bonusStars.deleteMany({ user_id: userId, bonus_id: bonusId });
  return deletedCount;
}

export default unstarBonus;
