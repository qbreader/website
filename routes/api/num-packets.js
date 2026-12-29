import validate, { rules } from '../validators/schema.js';
import getNumPackets from '../../database/qbreader/packets/get-num-packets.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { setName } = validate(req.query, { setName: rules.string.setName });
  const numPackets = await getNumPackets(setName);
  if (numPackets === 0) { res.statusCode = 404; }
  res.json({ numPackets });
});

export default router;
