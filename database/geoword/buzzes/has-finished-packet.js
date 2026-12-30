import getBuzzCount from './get-buzz-count.js';
import getQuestionCount from '../packets/get-question-count.js';
import getDivisionChoice from '../play/get-division-choice.js';

/**
 * @param {object} params
 * @param {String} params.packetName
 * @param {ObjectId} params.userId
 * @returns {Promise<Boolean>} whether the user has buzzed on as many questions as their chosen division has
 */
async function hasFinishedPacket ({ packetName, userId }) {
  const division = await getDivisionChoice(packetName, userId);
  const [buzzCount, questionCount] = await Promise.all([
    getBuzzCount(packetName, userId),
    getQuestionCount(packetName, division)
  ]);
  return buzzCount >= questionCount;
}

export default hasFinishedPacket;
