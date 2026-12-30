import getFinishedPacketNames from '../../../database/geoword/buzzes/get-finished-packet-names.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  if (!userId) { return res.json({ packetNames: [] }); }

  res.json({ packetNames: await getFinishedPacketNames(userId) });
});

export default router;
