import getFinishedPacketNames from '../../../database/geoword/get-finished-packet-names.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    return res.json({ packetNames: [] });
  }

  res.json({ packetNames: await getFinishedPacketNames(userId) });
});

export default router;
