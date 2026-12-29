import { payments } from '../collections.js';
import getUsername from '../../account-info/get-username.js';

export default async function getInvoice ({ _id }) {
  const payment = await payments.findOne({ _id }, { sort: { createdAt: -1 } });

  if (payment) {
    const [username, recordedByUsername] = await Promise.all([
      getUsername(payment.user_id),
      payment.recordedBy && getUsername(payment.recordedBy)
    ]);
    payment.username = username;
    if (payment.recordedBy) { payment.recordedByUsername = recordedByUsername; }
  }

  return payment;
}
