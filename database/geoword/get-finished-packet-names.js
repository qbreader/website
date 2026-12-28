import { buzzes } from './collections.js';
import getQuestionCount from './get-question-count.js';
import hasFinished from '../../server/geoword/has-finished.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<String[]>} the packets the user has finished
 */
async function getFinishedPacketNames (userId) {
  const userBuzzes = await buzzes.find({ user_id: userId }, { projection: { 'packet.name': 1 } }).toArray();
  const buzzesByPacketName = Map.groupBy(userBuzzes, buzz => buzz.packet.name);

  const startedPacketNames = [...buzzesByPacketName.keys()];
  const questionCounts = await Promise.all(startedPacketNames.map(packetName => getQuestionCount(packetName)));

  return startedPacketNames.filter((packetName, index) =>
    hasFinished({ buzzes: buzzesByPacketName.get(packetName), questionCount: questionCounts[index] }));
}

export default getFinishedPacketNames;
