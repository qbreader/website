import { geoword } from '../../collections.js';

async function recordDivision (packetName, division, userId) {
  const packet = await geoword.packets.findOne({ name: packetName });
  return await geoword.divisionChoices.replaceOne(
    { user_id: userId, 'packet.name': packetName },
    { user_id: userId, packet: { _id: packet._id, name: packetName }, set: packet.set, division },
    { upsert: true }
  );
}

export default recordDivision;
