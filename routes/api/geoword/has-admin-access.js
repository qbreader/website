import hasAnyPacketPrivileges from '../../../database/geoword/privileges/has-any-packet-privileges.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  if (!userId) {
    return res.json({ hasAdminAccess: false });
  }

  const hasAdminAccess = await hasAnyPacketPrivileges(userId);
  res.json({ hasAdminAccess });
});

export default router;
