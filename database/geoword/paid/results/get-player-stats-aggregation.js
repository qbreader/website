/**
 * Totals buzzes into each player's leaderboard stats.
 * Sorting and limiting are left to the caller, since PPG comes from the team standings.
 * @param {Object} options
 * @param {Object | string} options.groupBy - the `_id` to group buzzes by
 * @param {Object} options.match - which buzzes to count
 * @returns {Object[]} the aggregation pipeline
 */
export default function getPlayerStatsAggregation ({ groupBy, match }) {
  return [
    { $match: match },
    {
      $group: {
        _id: groupBy,
        active: { $first: '$active' },
        averageCorrectCelerity: { $avg: { $cond: [{ $gt: ['$points', 0] }, '$celerity', undefined] } },
        numberCorrect: { $sum: { $cond: [{ $gt: ['$points', 0] }, 1, 0] } },
        points: { $sum: '$points' },
        pointsPerTossup: { $avg: '$points' },
        tossupsHeard: { $sum: 1 }
      }
    }
  ];
}
