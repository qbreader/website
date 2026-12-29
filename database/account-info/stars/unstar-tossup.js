import { accountInfo } from '../../collections.js';

/**
 *
 * @param {ObjectId} userId
 * @param {ObjectId} tossupId
 * @returns {Promise<number>} - the number of tossup star documents deleted
 */
async function unstarTossup (userId, tossupId) {
  const { deletedCount } = await accountInfo.tossupStars.deleteMany({ user_id: userId, tossup_id: tossupId });
  return deletedCount;
}

export default unstarTossup;
