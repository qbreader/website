import { buzzes } from '../../collections.js';

import getSetTeamLeaderboard from './get-set-team-leaderboard.js';
import { comparePlayers } from '../../../../server/geoword/player-standings.js';
import { getPlayerPointsPerGame } from '../../../../server/geoword/play-round-robin.js';
import getUsername from '../../../account-info/get-username.js';

function getAggregation ({ packetNames }) {
  return [
    { $match: { 'packet.name': { $in: packetNames }, active: true } },
    {
      $group: {
        _id: { division: '$division', user_id: '$user_id' },
        averageCorrectCelerity: { $avg: { $cond: [{ $gt: ['$points', 0] }, '$celerity', undefined] } },
        numberCorrect: { $sum: { $cond: [{ $gt: ['$points', 0] }, 1, 0] } },
        points: { $sum: '$points' },
        pointsPerTossup: { $avg: '$points' },
        tossupsHeard: { $sum: 1 }
      }
    }
  ];
}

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
  const [results, teamLeaderboard] = await Promise.all([
    buzzes.aggregate(getAggregation({ packetNames })).toArray(),
    getSetTeamLeaderboard({ packetNames })
  ]);

  const divisions = new Set([...results.map(result => result._id.division), ...Object.keys(teamLeaderboard)]);
  const entries = await Promise.all([...divisions].map(async division => {
    const divisionResults = results.filter(result => result._id.division === division);
    const pointsPerGame = getPlayerPointsPerGame(teamLeaderboard[division] ?? []);

    const players = await Promise.all(divisionResults.map(async stats => {
      const userId = stats._id.user_id;
      return {
        ...stats,
        _id: userId,
        isYou: Boolean(viewerId) && userId.equals(viewerId),
        pointsPerGame: pointsPerGame.get(String(userId)) ?? null,
        username: await getUsername(userId)
      };
    }));

    const topPlayers = players.sort(comparePlayers).slice(0, limit);
    return [division, topPlayers];
  }));

  return Object.fromEntries(entries);
}
