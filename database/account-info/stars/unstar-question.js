import { starCollections } from '../collections.js';

/**
 * @param {import('mongodb').ObjectId} options.questionId
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<number>} how many stars were removed
 */
export default async function unstarQuestion ({ questionId, questionType, userId }) {
  const star = { user_id: userId, [`${questionType}_id`]: questionId };
  const { deletedCount } = await starCollections[questionType].deleteMany(star);
  return deletedCount;
}
