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
  return { ...buzz, buzzTime: buzz.duration ? getBuzzTime(buzz, buzz.duration)?.toFixed(2) : null };
}

/**
 * Downloads a zip with one CSV of buzzes for each of the set's packets that has any.
 * @param {string} setName
 */
export default async function exportBuzzpoints (setName) {
  const response = await fetch('/api/geoword/admin/set-buzzes?' + new URLSearchParams({ setName }));
  if (!response.ok) { throw new Error(`Failed to fetch buzzes: ${response.status}`); }

  const { buzzes } = await response.json();
  if (buzzes.length === 0) { return false; }

  // JSZip writes the UTC fields of an entry's date, but zip readers treat them as local time.
  // Shift the date by the timezone offset so the last modified time is correct for the user.
  const now = new Date();
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000);

  const zip = new JSZip();
  for (const [packetName, packetBuzzes] of Map.groupBy(buzzes, buzz => buzz.packetName)) {
    const csv = convertToCSV(
      Object.keys(COLUMNS),
      packetBuzzes.map(toRow),
      { columnNames: Object.values(COLUMNS), neutralizeFormulas: true }
    );
    zip.file(`${packetName}.csv`, csv, { date });
  }

  const a = document.createElement('a');
  a.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
  a.download = `${setName}-buzzpoints.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
  return true;
}
