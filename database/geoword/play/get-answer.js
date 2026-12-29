import { geoword } from '../../collections.js';

/**
 *
 * @param {String} packetName
 * @param {Number} questionNumber
 * @returns
 */
async function getAnswer (packetName, division, questionNumber) {
  const result = await geoword.tossups.findOne({ 'packet.name': packetName, division, questionNumber });

  if (!result) {
    return '';
  } else {
    return result.answer;
  }
}

export default getAnswer;
