import getUsername from '../../../account-info/get-username.js';
import { rankPlayers } from '../../../../server/geoword/player-standings.js';

/** Ranks a division's players best first and returns the top `limit` with their usernames. */
export default async function getPlayerStandings ({ limit, players, teamRecords, viewerId }) {
  const ranked = rankPlayers({ players, teamRecords, viewerId }).slice(0, limit);
  return await Promise.all(ranked.map(async player => ({ ...player, username: await getUsername(player._id) })));
}
