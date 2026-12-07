import { buzzes } from '../../collections.js';

import getPlayerStandings from './get-player-standings.js';
import getPlayerStatsAggregation from './get-player-stats-aggregation.js';
import getSetTeamLeaderboard from './get-set-team-leaderboard.js';

/**
 * Individual standings added up across packets. A player's points are totaled over every
 * packet in `packetNames`, and PPG comes from the cumulative team standings.
 * @param {Object} options
 * @param {Number} [options.limit] - players to return per division
 * @param {String[]} options.packetNames
 * @param {ObjectId} [options.viewerId] - marks the viewer with `isYou`
 * @returns {Promise<Object<string, Object[]>>} division name -> players, best first
 */
export default async function getSetLeaderboard ({ limit = 100, packetNames, viewerId }) {
  const aggregation = getPlayerStatsAggregation({
    groupBy: { division: '$division', user_id: '$user_id' },
    match: { active: true, 'packet.name': { $in: packetNames } }
  });

  const [results, teamLeaderboard] = await Promise.all([
    buzzes.aggregate(aggregation).toArray(),
    getSetTeamLeaderboard({ packetNames })
  ]);

  const divisions = new Set([...results.map(result => result._id.division), ...Object.keys(teamLeaderboard)]);
  const entries = await Promise.all([...divisions].map(async division => {
    const players = results
      .filter(result => result._id.division === division)
      .map(result => ({ ...result, _id: result._id.user_id }));
    return [division, await getPlayerStandings({ limit, players, teamRecords: teamLeaderboard[division] ?? [], viewerId })];
  }));

  return Object.fromEntries(entries);
}
