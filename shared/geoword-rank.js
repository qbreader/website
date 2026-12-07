/**
 * Only correct buzzes are ranked, by celerity. Tied buzzes share a rank.
 * @param {{ celerity: number, points: number }} buzz
 * @param {{ celerity: number, points: number }[]} questionBuzzes - every buzz to rank against on the same question
 * @returns {number | null} null if the buzz is incorrect
 */
export default function rankBuzz (buzz, questionBuzzes) {
  if (buzz.points <= 0) { return null; }
  return 1 + questionBuzzes.filter(other => other.points > 0 && other.celerity > buzz.celerity).length;
}
