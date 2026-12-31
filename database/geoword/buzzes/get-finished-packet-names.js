import { buzzes } from '../collections.js';
import hasFinishedPacket from './has-finished-packet.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<String[]>} the packets the user has finished
 */
async function getFinishedPacketNames (userId) {
  const startedPackets = await buzzes.aggregate([
    { $match: { user_id: userId } },
    { $group: { _id: '$packet.name' } }
  ]).toArray();

  const packetNames = startedPackets.map(packet => packet._id);
  const finished = await Promise.all(packetNames.map(packetName => hasFinishedPacket({ packetName, userId })));

  return packetNames.filter((packetName, index) => finished[index]);
}

export default getFinishedPacketNames;
