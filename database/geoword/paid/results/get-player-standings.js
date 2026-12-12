import getUsername from '../../../account-info/get-username.js';
import { rankPlayers } from '../../../../server/geoword/player-standings.js';

/**
 * Ranks one division's players and adds their usernames.
 * @param {Object} options
 * @param {Number} options.limit - players to return
 * @param {Object[]} options.players - each player's stats, with `_id` their user id
 * @param {Object[]} options.teamRecords - the division's team standings, for each player's PPG
 * @param {ObjectId} [options.viewerId] - marks the viewer with `isYou`
 * @returns {Promise<Object[]>} the top players, best first
 */
export default async function getPlayerStandings ({ limit, players, teamRecords, viewerId }) {
  const ranked = rankPlayers({ limit, players, teamRecords, viewerId });
  return await Promise.all(ranked.map(async player => ({ ...player, username: await getUsername(player._id) })));
}
