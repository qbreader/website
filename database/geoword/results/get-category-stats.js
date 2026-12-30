import { buzzes } from '../collections.js';
import getUsername from '../../account-info/users/get-username.js';
import getDivisions from '../packets/get-divisions.js';

function getAggregation ({ division, includeInactive, packetNames }) {
  return [
    {
      $match: {
        division,
        'packet.name': { $in: packetNames },
        ...(!includeInactive && { active: true })
      }
    },
    { $addFields: { isCorrect: { $gt: ['$points', 0] } } },
    { $addFields: { correctCelerity: { $cond: ['$isCorrect', '$celerity', undefined] } } },
    {
      $lookup: {
        from: 'tossups',
        localField: 'tossup_id',
        foreignField: '_id',
        as: 'tossup'
      }
    },
    { $unwind: '$tossup' },
    {
      $group: {
        _id: { category: '$tossup.category', user_id: '$user_id' },
        active: { $first: '$active' },
        averageCorrectCelerity: { $avg: '$correctCelerity' },
        numberCorrect: { $sum: { $cond: ['$isCorrect', 1, 0] } },
        pointsPerTossup: { $avg: '$points' },
        points: { $sum: '$points' },
        tossupsHeard: { $sum: 1 }
      }
    },
    { $sort: { points: -1, averageCorrectCelerity: -1 } },
    {
      $group: {
        _id: '$_id.category',
        averageCorrectCelerity: { $avg: '$averageCorrectCelerity' },
        averagePointsPerTossup: { $avg: '$pointsPerTossup' },
        players: {
          $push: {
            user_id: '$_id.user_id',
            active: '$active',
            averageCorrectCelerity: '$averageCorrectCelerity',
            numberCorrect: '$numberCorrect',
            points: '$points',
            pointsPerTossup: '$pointsPerTossup',
            tossupsHeard: '$tossupsHeard'
          }
        }
      }
    },
    { $addFields: { category: '$_id' } },
    { $sort: { category: 1 } }
  ];
}

/**
 * @param {Object} options
 * @param {String[]} options.packetNames - the packets to total over; pass one for a single packet's stats
 * @param {Boolean} [options.includeInactive]
 * @param {ObjectId} [options.viewerId] - marks the viewer with `isYou`
 * @returns {Promise<Object<string, Object[]>>} division name -> each category's leaderboard
 */
async function getCategoryLeaderboard ({ packetNames, includeInactive = false, viewerId }) {
  const packetDivisions = await Promise.all(packetNames.map(getDivisions));
  const divisions = [...new Set(packetDivisions.flat().filter(Boolean))];
  if (divisions.length === 0) {
    return {};
  }

  const queries = divisions.map(division => {
    const aggregation = getAggregation({ division, includeInactive, packetNames });
    return buzzes.aggregate(aggregation).toArray();
  });

  const results = await Promise.all(queries);
  for (const leaderboard of results) {
    for (const category of leaderboard) {
      for (const player of category.players) {
        player.username = await getUsername(player.user_id);
        player.isYou = player.user_id?.equals(viewerId) ?? false;
      }
    }
  }

  return Object.fromEntries(
    divisions.map((division, index) => [division, results[index]])
  );
}

export default getCategoryLeaderboard;
