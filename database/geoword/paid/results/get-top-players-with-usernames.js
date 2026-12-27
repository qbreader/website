import getUsername from '../../../account-info/get-username.js';
import { comparePlayers } from '../../../../server/geoword/player-standings.js';
import { getPlayerPointsPerGame } from '../../../../server/geoword/play-round-robin.js';

/** Ranks a division's players best first and returns the top `limit` with their usernames. */
export default async function getTopPlayersWithUsernames ({ limit, players, teamRecords, viewerId }) {
  const pointsPerGame = getPlayerPointsPerGame(teamRecords);
  const topPlayers = players
    .filter(player => player._id)
    .map(player => ({
      ...player,
      isYou: Boolean(viewerId) && player._id.equals(viewerId),
      pointsPerGame: pointsPerGame.get(String(player._id)) ?? null
    }))
    .sort(comparePlayers)
    .slice(0, limit);
  return await Promise.all(topPlayers.map(async player => ({ ...player, username: await getUsername(player._id) })));
}
