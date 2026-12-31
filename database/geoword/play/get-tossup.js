import { tossups } from '../collections.js';

/**
 * @param {object} params
 * @param {String} params.division
 * @param {String} params.packetName
 * @param {Number} params.questionNumber
 * @returns {Promise<Object | null>}
 */
async function getTossup ({ division, packetName, questionNumber }) {
  return await tossups.findOne({ 'packet.name': packetName, division, questionNumber });
}

export default getTossup;
