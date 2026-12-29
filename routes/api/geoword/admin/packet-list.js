import getManagedPacketList from '../../../../database/geoword/get-managed-packet-list.js';
import isAdminById from '../../../../database/account-info/is-admin-by-id.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const packetList = await getManagedPacketList(res.locals.userId);
  res.json({ isAdmin: await isAdminById(res.locals.userId), packetList });
});

export default router;
