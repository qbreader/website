import { starCollections } from '../collections.js';

/**
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<number>} how many stars were removed
 */
export default async function clearStars ({ questionType, userId }) {
  const result = await starCollections[questionType].deleteMany({ user_id: userId });
  return result.deletedCount;
}
