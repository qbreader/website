/**
 * @param {{dead: number, total: number}} deadTossupStats
 * @returns {string} e.g. 'dead: 1/4 (25%)'
 */
export default function formatDeadTossups ({ dead, total }) {
  const percent = Math.round(100 * dead / total) || 0;
  return `dead: ${dead}/${total} (${percent}%)`;
}
