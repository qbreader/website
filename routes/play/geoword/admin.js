import hasAnyPacketPrivileges from '../../../database/geoword/privileges/has-any-packet-privileges.js';
import hasPacketPrivileges from '../../../database/geoword/privileges/has-packet-privileges.js';
import redirectIfLoggedOut from '../../redirect-if-logged-out.js';

import { Router } from 'express';

const router = Router();

router.use(redirectIfLoggedOut);

router.use(async (req, res, next) => {
  const { userId } = res.locals;
  if (!(await hasAnyPacketPrivileges(userId))) {
    return res.redirect('/user/login');
  }

  const { packetName } = req.query;
  if (typeof packetName === 'string' && !(await hasPacketPrivileges(packetName, userId))) {
    return res.redirect('/play/geoword/admin/');
  }

  next();
});

export default router;
