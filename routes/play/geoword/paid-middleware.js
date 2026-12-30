import hasPacketPrivileges from '../../../database/geoword/privileges/has-packet-privileges.js';
import checkPayment from '../../../database/geoword/payments/check-payment.js';
import getPacketStatus from '../../../database/geoword/packets/get-packet-status.js';

export default async function paidMiddleware (req, res, next) {
  const { userId } = res.locals;
  if (!userId) { return res.redirect('/play/geoword/login'); }

  const packetName = req.query.packetName;
  const status = await getPacketStatus(packetName);

  if (status === null) {
    return res.redirect('/play/geoword');
  }

  if (status === false && !(await hasPacketPrivileges(packetName, userId))) {
    return res.redirect('/play/geoword');
  }

  const paid = await checkPayment(packetName, userId);

  if (!paid) {
    return res.redirect(`/play/geoword/payment?packetName=${packetName}`);
  }

  next();
}
