import { starCollections } from '../collections.js';

/**
 * @param {import('mongodb').ObjectId} options.questionId
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<boolean>}
 */
export default async function isStarred ({ questionId, questionType, userId }) {
  const star = { user_id: userId, [`${questionType}_id`]: questionId };
  const count = await starCollections[questionType].countDocuments(star);
  return count > 0;
}
