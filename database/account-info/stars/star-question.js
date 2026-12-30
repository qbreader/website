import { starCollections } from '../collections.js';

/**
 * @param {import('mongodb').ObjectId} options.questionId
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<boolean>} whether the star is new
 */
export default async function starQuestion ({ questionId, questionType, userId }) {
  const star = { user_id: userId, [`${questionType}_id`]: questionId };
  const result = await starCollections[questionType].updateOne(star, { $set: star }, { upsert: true });
  return result.upsertedCount > 0;
}
