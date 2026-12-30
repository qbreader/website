import { perTossupData, soloTossupData } from '../collections.js';
import generateMatchDocument from './generate-match-document.js';
import { STATS_TIME_ZONE } from '../../../shared/stats-time.js';

/**
 * Daily counts of singleplayer tossups finished and, of those, dead ones.
 * @param {ObjectId} userId
 * @param {Object} query - the same filters as `generateMatchDocument`
 * @returns {Promise<{ _id: Date, count: number, dead: number }[]>}
 */
export default async function getSoloTossupGraphStats (userId, query) {
  if (!query.includeSingleplayer) { return []; }

  // every record is singleplayer, so the multiplayer filter does not apply
  const { 'data.created': created, difficulty, set_id: setId } = await generateMatchDocument({ userId, ...query, includeMultiplayer: true });

  return await soloTossupData.aggregate([
    { $match: { user_id: userId, ...(created && { created }) } },
    // difficulty and set are stored with the tossup
    { $lookup: { from: perTossupData.collectionName, localField: 'tossup_id', foreignField: '_id', as: 'tossup' } },
    {
      $match: {
        tossup: {
          $elemMatch: {
            ...(difficulty && { difficulty }),
            ...(setId !== undefined && { set_id: setId })
          }
        }
      }
    },
    {
      $group: {
        _id: { $dateTrunc: { date: '$created', unit: 'day', binSize: 1, timezone: STATS_TIME_ZONE } },
        count: { $sum: 1 },
        dead: { $sum: { $cond: ['$dead', 1, 0] } }
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray();
}
