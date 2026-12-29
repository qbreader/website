import { geoword } from '../collections.js';

/**
 *
 * @param {String} packetName
 * @returns {Promise<Array<String>>} divisions
 */
async function getDivisions (packetName) {
  const packet = await geoword.packets.findOne({ name: packetName });
  return packet?.divisions;
}

export default getDivisions;
