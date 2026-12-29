import { geoword } from '../collections.js';

async function getBuzzCount (packetName, userId) {
  return await geoword.buzzes.countDocuments({ 'packet.name': packetName, user_id: userId });
}

export default getBuzzCount;
