import hasAnyPacketPrivileges from '../../../database/geoword/has-any-packet-privileges.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    return res.json({ hasAdminAccess: false });
  }

  const hasAdminAccess = await hasAnyPacketPrivileges(userId);
  res.json({ hasAdminAccess });
});

export default router;
