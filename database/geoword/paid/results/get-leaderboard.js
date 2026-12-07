import { buzzes } from '../../collections.js';

import getDivisions from '../../get-divisions.js';
import getPlayerStandings from './get-player-standings.js';
import getPlayerStatsAggregation from './get-player-stats-aggregation.js';
import getTeamLeaderboard from './get-team-leaderboard.js';

export default async function getLeaderboard ({ includeInactive = false, limit = 100, packetName, viewerId }) {
  const divisions = await getDivisions(packetName);
  if (!divisions || divisions.length === 0) {
    return {};
  }
  const queries = divisions.map(division => {
    const match = { division, 'packet.name': packetName, ...(!includeInactive && { active: true }) };
    return buzzes.aggregate(getPlayerStatsAggregation({ groupBy: '$user_id', match })).toArray();
  });

  const [results, teamLeaderboard] = await Promise.all([
    Promise.all(queries),
    getTeamLeaderboard({ packetName, includeInactive })
  ]);

  const entries = await Promise.all(divisions.map(async (division, index) => {
    const players = await getPlayerStandings({ limit, players: results[index], teamRecords: teamLeaderboard[division] ?? [], viewerId });
    return [division, players];
  }));
  return Object.fromEntries(entries);
}
