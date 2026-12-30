import { packets } from './collections.js';

/**
 * Retrieves the list of packets for a given set name, sorted by packet number.
 *
 * @param {string} setName - The name of the set to retrieve packets from.
 * @returns {Promise<{name: string, number: number}[]>} A promise that resolves to an array of packet objects, each containing a name and number.
 */
export default async function getPacketList (setName) {
  if (!setName) { return []; }

  const aggregation = [
    { $match: { 'set.name': setName } },
    { $sort: { number: 1 } },
    { $project: { _id: 0, name: 1, number: 1 } }
  ];

  return await packets.aggregate(aggregation).toArray();
}
