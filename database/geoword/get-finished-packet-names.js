import { geoword } from '../collections.js';
import getQuestionCount from './get-question-count.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<String[]>} the packets the user has finished
 */
async function getFinishedPacketNames (userId) {
  const startedPackets = await geoword.buzzes.aggregate([
    { $match: { user_id: userId } },
    { $group: { _id: '$packet.name', buzzCount: { $sum: 1 } } }
  ]).toArray();

  const questionCounts = await Promise.all(startedPackets.map(packet => getQuestionCount(packet._id)));
  const finishedPackets = startedPackets.filter((packet, index) => packet.buzzCount >= questionCounts[index]);

  return finishedPackets.map(packet => packet._id);
}

export default getFinishedPacketNames;
