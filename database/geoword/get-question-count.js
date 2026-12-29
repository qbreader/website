import { geoword } from '../collections.js';

async function getQuestionCount (packetName, division) {
  if (division === undefined) {
    const packet = await geoword.packets.findOne({ name: packetName });
    const count = await geoword.tossups.countDocuments({ 'packet.name': packetName });
    return Math.round(count / packet.divisions.length);
  }

  return await geoword.tossups.countDocuments({ 'packet.name': packetName, division });
}

export default getQuestionCount;
