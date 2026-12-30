import checkPayment from '../../../database/geoword/payments/check-payment.js';

/** Rejects a logged in user who hasn't paid for `packetName`. */
export default async function requirePayment (req, res, next) {
  const paid = await checkPayment(req.query.packetName, res.locals.userId);
  if (!paid) { return res.status(403).send('Payment required'); }
  next();
}
