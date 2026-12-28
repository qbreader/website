import getResult from '../../get-result.js';

/**
 * @param {Array<{ teams: Array<{ points: number }> }>} matches - each with your side first
 * @returns {{ record: string, totalPoints: [number, number] }} your win-loss-tie record, and each side's points
 */
export default function summarizeMatches (matches) {
  const resultCounts = { L: 0, T: 0, W: 0 };
  const totalPoints = [0, 0];
  for (const { teams: [own, opponent] } of matches) {
    resultCounts[getResult(own.points, opponent.points)]++;
    totalPoints[0] += own.points;
    totalPoints[1] += opponent.points;
  }

  const { L, T, W } = resultCounts;
  return { record: `${W}-${L}-${T}`, totalPoints };
}
