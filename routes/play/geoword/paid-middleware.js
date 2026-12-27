import hasPacketPrivileges from '../../../database/geoword/has-packet-privileges.js';
import checkPayment from '../../../database/geoword/check-payment.js';
import getPacketStatus from '../../../database/geoword/get-packet-status.js';
import { checkToken } from '../../../server/authentication.js';

export default async function paidMiddleware (req, res, next) {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    delete req.session;
    return res.redirect('/play/geoword/login');
  }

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

  res.locals.userId = userId;
  next();
}
