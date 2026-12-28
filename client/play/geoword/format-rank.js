/** An incorrect buzz's rank is where it would have placed, so it goes in parentheses. */
export default function formatRank (rank, points) {
  if (rank == null) { return '—'; }
  return points > 0 ? String(rank) : `(${rank})`;
}
