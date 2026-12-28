/**
 * @param {Array<{ celerity: number, points: number }>} buzzes - one player's buzzes
 */
export default function summarizeBuzzes (buzzes) {
  const correct = buzzes.filter(buzz => buzz.points > 0);
  const points = buzzes.reduce((total, buzz) => total + buzz.points, 0);
  const totalCorrectCelerity = correct.reduce((total, buzz) => total + buzz.celerity, 0);

  return {
    averageCorrectCelerity: correct.length === 0 ? 0 : totalCorrectCelerity / correct.length,
    bestCelerity: Math.max(0, ...correct.map(buzz => buzz.celerity)),
    numberCorrect: correct.length,
    points,
    pointsPerTossup: buzzes.length === 0 ? 0 : points / buzzes.length,
    tossupsHeard: buzzes.length
  };
}
