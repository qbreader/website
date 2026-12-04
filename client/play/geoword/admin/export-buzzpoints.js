/* global JSZip */
import { getBuzzTime } from '../buzzpoints/time.js';
import { convertToCSV } from '../../../scripts/download.js';

const COLUMNS = {
  packetName: 'packet',
  division: 'division',
  questionNumber: 'question_number',
  answer: 'answer',
  username: 'username',
  teamName: 'team',
  buzzTime: 'buzz_time',
  celerity: 'celerity',
  points: 'points',
  isCorrect: 'correct',
  givenAnswer: 'given_answer',
  active: 'active'
};

function toRow (buzz) {
  const row = { ...buzz, buzzTime: buzz.duration ? getBuzzTime(buzz, buzz.duration)?.toFixed(2) : null };
  return Object.fromEntries(Object.entries(COLUMNS).map(([field, column]) => [column, row[field]]));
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
    zip.file(`${packetName}.csv`, convertToCSV(Object.values(COLUMNS), packetBuzzes.map(toRow), { neutralizeFormulas: true }));
  }

  const a = document.createElement('a');
  a.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
  a.download = `${setName}-buzzpoints.zip`;
  a.click();
  URL.revokeObjectURL(a.href);
  return true;
}
