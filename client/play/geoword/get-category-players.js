/**
 * One category's players, in the same shape as the overall leaderboard's.
 * @param {object} options
 * @param {{ users: Array<{ user: object }> }} [options.categoryStats] - none if the division lacks the category
 * @param {string} options.myUsername
 */
export default function getCategoryPlayers ({ categoryStats, myUsername }) {
  const users = categoryStats?.users ?? [];
  return users.map(({ user: { number, ...stats } }) =>
    ({ ...stats, isYou: stats.username === myUsername, pointsPerGame: null, tossupsHeard: number }));
}
