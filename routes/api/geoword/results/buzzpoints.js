import validate, { rules } from '../../../validators/schema.js';
import getPacketSet from '../../../../database/geoword/packets/get-packet-set.js';
import getBuzzpoints from '../../../../database/geoword/results/get-buzzpoints.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = validate(req.query, { packetName: rules.string() });
  const { userId } = res.locals;

  const set = await getPacketSet(packetName);

  res.json({ buzzpoints: await getBuzzpoints({ packetName, viewerId: userId, setId: set?._id }) });
});

export default router;
