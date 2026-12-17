import { bonuses, packets, tossups } from '../collections.js';

/**
 * @param {object} params
 * @param {number} params.packetNumber
 * @param {string} params.setName
 * @returns {Promise<{ bonusCount: number, packetExists: boolean, tossupCount: number }>} how many questions the packet has, which is 0 for a packet that doesn't exist yet
 */
export default async function countPacketQuestions ({ packetNumber, setName }) {
  const packet = await packets.findOne({ 'set.name': setName, number: packetNumber });
  if (!packet) { return { bonusCount: 0, packetExists: false, tossupCount: 0 }; }

  const [bonusCount, tossupCount] = await Promise.all([
    bonuses.countDocuments({ 'packet._id': packet._id }),
    tossups.countDocuments({ 'packet._id': packet._id })
  ]);
  return { bonusCount, packetExists: true, tossupCount };
}
