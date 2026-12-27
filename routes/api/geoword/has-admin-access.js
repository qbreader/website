import hasAnyPacketPrivileges from '../../../database/geoword/has-any-packet-privileges.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { username, token } = req.session;
  const userId = checkToken(username, token);
  if (!userId) {
    return res.json({ hasAdminAccess: false });
  }

  const hasAdminAccess = await hasAnyPacketPrivileges(userId);
  res.json({ hasAdminAccess });
});

export default router;
