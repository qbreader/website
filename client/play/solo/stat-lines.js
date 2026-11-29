import formatCelerity from '../../scripts/utilities/format-celerity.js';

/** @returns {string} a player's tossup stats */
export function formatTossupStats ({ superpowers, powers, tens, negs, tuh, points, celerity }) {
  const averageCelerity = formatCelerity(celerity.correct.average);
  const plural = (tuh === 1) ? '' : 's';
  const statPrefix = superpowers > 0 ? `${superpowers}/${powers}/${tens}/${negs}` : `${powers}/${tens}/${negs}`;
  return `${statPrefix} with ${tuh} tossup${plural} seen (${points} pts, celerity: ${averageCelerity})`;
}

/** @returns {number} the number of bonuses that a team's bonus stats cover */
export function countBonuses (stats) {
  return stats[0] + stats[10] + stats[20] + stats[30];
}

/** @returns {string} a team's bonus stats */
export function formatBonusStats (stats) {
  const numBonuses = countBonuses(stats);
  const points = 30 * stats[30] + 20 * stats[20] + 10 * stats[10];
  const ppb = Math.round(100 * points / numBonuses) / 100 || 0;
  const includePlural = (numBonuses === 1) ? '' : 'es';
  return `${ppb} PPB with ${numBonuses} bonus${includePlural} seen (${stats[30]}/${stats[20]}/${stats[10]}/${stats[0]}, ${points} pts)`;
}
