export const RESULT_LABELS = { W: 'Win', L: 'Loss', T: 'Tie' };

/** @returns {'W' | 'L' | 'T'} */
export default function getResult (ownPoints, opponentPoints) {
  if (ownPoints === opponentPoints) { return 'T'; }
  return ownPoints > opponentPoints ? 'W' : 'L';
}
