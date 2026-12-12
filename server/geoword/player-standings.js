import { getPlayerPointsPerGame } from './play-round-robin.js';

/**
 * Orders players best first: PPG > points > correct answers > average celerity.
 * Players without a PPG (not on a team that has played a match) go last.
 * @param {{ pointsPerGame: number | null, points: number, numberCorrect: number, averageCorrectCelerity: number | null }} a
 * @param {{ pointsPerGame: number | null, points: number, numberCorrect: number, averageCorrectCelerity: number | null }} b
 * @returns {number} negative if `a` ranks above `b`
 */
export function comparePlayers (a, b) {
  return (b.pointsPerGame ?? Number.MIN_SAFE_INTEGER) - (a.pointsPerGame ?? Number.MIN_SAFE_INTEGER) ||
    b.points - a.points ||
    b.numberCorrect - a.numberCorrect ||
    (b.averageCorrectCelerity ?? -1) - (a.averageCorrectCelerity ?? -1);
}

export function rankPlayers ({ limit, players, teamRecords, viewerId }) {
  const pointsPerGame = getPlayerPointsPerGame(teamRecords);
  return players
    .map(player => ({
      ...player,
      isYou: Boolean(viewerId) && player._id.equals(viewerId),
      pointsPerGame: pointsPerGame.get(String(player._id)) ?? null
    }))
    .sort(comparePlayers)
    .slice(0, limit);
}
