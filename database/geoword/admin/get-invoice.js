import { geoword } from '../../collections.js';
import getUsername from '../../account-info/get-username.js';

export default async function getInvoice ({ _id }) {
  const payment = await geoword.payments.findOne({ _id }, { sort: { createdAt: -1 } });

  if (payment) {
    payment.username = await getUsername(payment.user_id);
    if (payment.recordedBy) {
      payment.recordedByUsername = await getUsername(payment.recordedBy);
    }
  }

  return payment;
}
