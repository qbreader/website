import { geoword } from '../../collections.js';
import getDivisions from '../get-divisions.js';
import getTopPlayersWithUsernames from './get-top-players-with-usernames.js';
import { playerStatsFields } from './player-stats-fields.js';
import getTeamLeaderboard from './get-team-leaderboard.js';

export default async function getLeaderboard ({ includeInactive = false, limit = 100, packetName, viewerId }) {
  const divisions = await getDivisions(packetName);
  if (!divisions || divisions.length === 0) {
    return {};
  }
  const queries = divisions.map(division => {
    const aggregation = [
      { $match: { division, 'packet.name': packetName, ...(!includeInactive && { active: true }) } },
      { $group: { _id: '$user_id', ...playerStatsFields } }
    ];
    return geoword.buzzes.aggregate(aggregation).toArray();
  });

  const [results, teamLeaderboard] = await Promise.all([
    Promise.all(queries),
    getTeamLeaderboard({ packetName, includeInactive })
  ]);

  const entries = await Promise.all(divisions.map(async (division, index) => {
    const players = await getTopPlayersWithUsernames({ limit, players: results[index], teamRecords: teamLeaderboard[division] ?? [], viewerId });
    return [division, players];
  }));
  return Object.fromEntries(entries);
}
