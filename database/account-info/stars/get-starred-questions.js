import getStarIds from './get-star-ids.js';
import { bonuses, tossups } from '../../qbreader/collections.js';

/**
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<object[]>}
 */
export default async function getStarredQuestions ({ questionType, userId }) {
  const questions = questionType === 'tossup' ? tossups : bonuses;
  const ids = await getStarIds({ questionType, userId });
  return await questions.find({ _id: { $in: ids } }).toArray();
}
