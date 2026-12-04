/* global JSZip */
import { getBuzzTime } from '../buzzpoints/time.js';
import { convertToCSV } from '../../../scripts/download.js';

const HEADER = ['packet', 'division', 'question_number', 'answer', 'username', 'team', 'buzz_time', 'celerity', 'points', 'correct', 'given_answer', 'active'];

function toRow (buzz) {
  const buzzTime = buzz.duration ? getBuzzTime(buzz, buzz.duration) : null;
  return {
    packet: buzz.packetName,
    division: buzz.division,
    question_number: buzz.questionNumber,
    answer: buzz.answer,
    username: buzz.username,
    team: buzz.teamName,
    buzz_time: buzzTime?.toFixed(2),
    celerity: buzz.celerity,
    points: buzz.points,
    correct: buzz.isCorrect,
    given_answer: buzz.givenAnswer,
    active: buzz.active
  };
}

/**
 * Downloads a zip with one CSV of buzzes for each of the set's packets that has any.
 * @param {string} setName
 * @returns {Promise<boolean>} false if the set has no buzzes, in which case nothing is downloaded
 */
export default async function exportBuzzpoints (setName) {
  const response = await fetch('/api/geoword/admin/set-buzzes?' + new URLSearchParams({ setName }));
  if (!response.ok) { throw new Error(`Failed to fetch buzzes: ${response.status}`); }

  const { buzzes } = await response.json();
  if (buzzes.length === 0) { return false; }

  const zip = new JSZip();
  for (const [packetName, packetBuzzes] of Map.groupBy(buzzes, buzz => buzz.packetName)) {
    zip.file(`${packetName}.csv`, convertToCSV(HEADER, packetBuzzes.map(toRow), { neutralizeFormulas: true }));
  }

  const a = document.createElement('a');
  a.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
  a.download = `${setName}-buzzpoints.zip`;
  a.click();
  URL.revokeObjectURL(a.href);
  return true;
}
