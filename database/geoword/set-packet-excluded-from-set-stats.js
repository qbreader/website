import { packets } from './collections.js';

/**
 * @param {String} packetName
 * @param {Boolean} excluded
 * @returns {Promise<Boolean>} whether the packet exists
 */
async function setPacketExcludedFromSetStats (packetName, excluded) {
  const { matchedCount } = await packets.updateOne({ name: packetName }, { $set: { excludeFromSetStats: excluded } });
  return matchedCount > 0;
}

export default setPacketExcludedFromSetStats;
