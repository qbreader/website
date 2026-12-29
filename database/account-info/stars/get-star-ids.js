import { starCollections } from '../collections.js';

/**
 * @param {'bonus' | 'tossup'} options.questionType
 * @param {import('mongodb').ObjectId} options.userId
 * @returns {Promise<import('mongodb').ObjectId[]>} newest star first
 */
export default async function getStarIds ({ questionType, userId }) {
  const aggregation = [
    { $match: { user_id: userId } },
    { $addFields: { insertTime: { $toDate: '$_id' } } },
    { $sort: { insertTime: -1 } }
  ];

  const stars = await starCollections[questionType].aggregate(aggregation).toArray();
  return stars.map(star => star[`${questionType}_id`]);
}
