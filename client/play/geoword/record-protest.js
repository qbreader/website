/**
 * Records a protest for an incorrect buzz.
 * @param {object} params
 * @param {string} params.packetName
 * @param {number} params.questionNumber
 * @param {string} [params.explanation] - why the player thinks their answer should count
 * @returns {Promise<boolean>} whether the protest was recorded (false on a network error or if the buzz can't be protested).
 */
export default async function recordProtest ({ packetName, questionNumber, explanation = '' }) {
  const response = await fetch('/api/geoword/paid/play/record-protest?' + new URLSearchParams({ packetName, questionNumber }), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ explanation })
  }).catch(() => null);

  return response?.ok === true;
}
