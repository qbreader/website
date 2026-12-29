import getBonusIds from './get-ids-bonus.js';
import { bonuses } from '../../qbreader/collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<types.Bonus[]>}
 */
export default async function getBonusStars (userId) {
  const bonusIds = await getBonusIds(userId);
  const questions = await bonuses.find({ _id: { $in: bonusIds } }).toArray();
  const questionsById = new Map(questions.map(bonus => [String(bonus._id), bonus]));
  // a starred bonus may no longer exist
  return bonusIds.map(id => questionsById.get(String(id))).filter(Boolean);
}
