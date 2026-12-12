import getUsername from '../../../account-info/get-username.js';
import { rankPlayers } from '../../../../server/geoword/player-standings.js';

export default async function getPlayerStandings ({ limit, players, teamRecords, viewerId }) {
  const ranked = rankPlayers({ limit, players, teamRecords, viewerId });
  return await Promise.all(ranked.map(async player => ({ ...player, username: await getUsername(player._id) })));
}
