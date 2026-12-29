import { geoword } from '../collections.js';
import getSetPayment from './get-set-payment.js';
import hasPacketPrivileges from './has-packet-privileges.js';

/**
 * @param {String} packetName
 * @param {String} username
 * @returns {Promise<Boolean>} true if the user has paid for the packet, if the packet is free, or if the user has privileges on the packet (an admin or special user).
 */
async function checkPayment (packetName, userId) {
  const packet = await geoword.packets.findOne({ name: packetName });

  if (!packet) {
    return false;
  } else if (packet.costInCents === 0) {
    return true;
  }

  if (await hasPacketPrivileges(packetName, userId)) {
    return true;
  }

  const setPayment = await getSetPayment(packetName);
  if (setPayment) {
    return !!await geoword.payments.findOne({ 'set._id': setPayment.set._id, user_id: userId, packet: { $exists: false } });
  }

  const result = await geoword.payments.findOne({ 'packet.name': packetName, user_id: userId });
  return !!result;
}

export default checkPayment;
