export const playerStatsFields = {
  active: { $first: '$active' },
  averageCorrectCelerity: { $avg: { $cond: [{ $gt: ['$points', 0] }, '$celerity', undefined] } },
  numberCorrect: { $sum: { $cond: [{ $gt: ['$points', 0] }, 1, 0] } },
  points: { $sum: '$points' },
  pointsPerTossup: { $avg: '$points' },
  tossupsHeard: { $sum: 1 }
};
