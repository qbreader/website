import { packets } from './collections.js';
// eslint-disable-next-line no-unused-vars
import * as types from '../../types.js';

/**
 * Retrieves the list of packets for a given set name, sorted by packet number.
 * Returns whole packet documents, which users of the public API may rely on.
 *
 * @param {string} setName - The name of the set to retrieve packets from.
 * @returns {Promise<types.Packet[]>}
 */
export default async function getPacketList (setName) {
  if (!setName) { return []; }

  const packetList = await packets.find({ 'set.name': setName }, { sort: { number: 1 } }).toArray();

  return packetList;
}
