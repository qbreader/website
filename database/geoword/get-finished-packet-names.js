import { buzzes } from './collections.js';
import getBuzzCount from './get-buzz-count.js';
import getQuestionCount from './get-question-count.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<String[]>} the packets the user has finished
 */
async function getFinishedPacketNames (userId) {
  const startedPacketNames = await buzzes.distinct('packet.name', { user_id: userId });
  const finished = await Promise.all(startedPacketNames.map(async packetName => {
    const [buzzCount, questionCount] = await Promise.all([getBuzzCount(packetName, userId), getQuestionCount(packetName)]);
    return buzzCount >= questionCount;
  }));

  return startedPacketNames.filter((_, index) => finished[index]);
}

export default getFinishedPacketNames;
