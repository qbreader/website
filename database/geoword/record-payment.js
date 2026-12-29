import { geoword } from '../collections.js';
import getSetPayment from './get-set-payment.js';

/**
 * @param {String} packetName
 * @param {ObjectId} userId
 * @param {{ manual?: boolean, amountInCents?: number, recordedBy?: ObjectId }} [options]
 */
async function recordPayment (packetName, userId, { manual = false, amountInCents = null, recordedBy = null } = {}) {
  const setPayment = await getSetPayment(packetName);
  if (setPayment) {
    return await geoword.payments.replaceOne(
      { user_id: userId, 'set._id': setPayment.set._id, packet: { $exists: false } },
      { user_id: userId, set: setPayment.set, createdAt: new Date(), manual, amountInCents, recordedBy },
      { upsert: true }
    );
  }

  const packet = await geoword.packets.findOne({ name: packetName });
  return await geoword.payments.replaceOne(
    { user_id: userId, 'packet.name': packetName },
    { user_id: userId, packet: { _id: packet._id, name: packetName }, set: packet.set, createdAt: new Date(), manual, amountInCents, recordedBy },
    { upsert: true }
  );
}

export default recordPayment;
