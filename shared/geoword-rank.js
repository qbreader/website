/**
 * Where a buzz's celerity would place among the correct buzzes on its question. Tied buzzes share a rank.
 * @param {{ celerity: number }} buzz
 * @param {{ celerity: number, points: number }[]} questionBuzzes - every buzz to rank against on the same question
 * @returns {number}
 */
export function getRankAssumingCorrect (buzz, questionBuzzes) {
  return 1 + questionBuzzes.filter(other => other.points > 0 && other.celerity > buzz.celerity).length;
}

/**
 * Only correct buzzes are ranked.
 * @param {{ celerity: number, points: number }} buzz
 * @param {{ celerity: number, points: number }[]} questionBuzzes - every buzz to rank against on the same question
 * @returns {number | null} null if the buzz is incorrect
 */
export function getRank (buzz, questionBuzzes) {
  if (buzz.points <= 0) { return null; }
  return getRankAssumingCorrect(buzz, questionBuzzes);
}
