import getBuzzCount from '../../../database/geoword/get-buzz-count.js';
import getQuestionCount from '../../../database/geoword/get-question-count.js';
import hasPacketPrivileges from '../../../database/geoword/has-packet-privileges.js';

/**
 * Only lets through users who finished the packet or have privileges for it.
 * Must run after `paidMiddleware`, which sets `res.locals.userId`.
 */
export default async function finishedMiddleware (req, res, next) {
  const { packetName } = req.query;
  const { userId } = res.locals;

  const [privileged, buzzCount, questionCount] = await Promise.all([
    hasPacketPrivileges(packetName, userId),
    getBuzzCount(packetName, userId),
    getQuestionCount(packetName)
  ]);

  if (!privileged && buzzCount < questionCount) {
    return res.status(403).send('You must finish the game before viewing this page.');
  }

  next();
}
