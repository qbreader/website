import getTossupIds from './get-ids-tossup.js';
import { tossups } from '../../qbreader/collections.js';

/**
 *
 * @param {ObjectId} userId
 * @returns {Promise<types.Tossup[]>}
 */
export default async function getTossupStars (userId) {
  const tossupIds = await getTossupIds(userId);
  const questions = await tossups.find({ _id: { $in: tossupIds } }).toArray();
  const questionsById = new Map(questions.map(tossup => [String(tossup._id), tossup]));
  // a starred tossup may no longer exist
  return tossupIds.map(id => questionsById.get(String(id))).filter(Boolean);
}
