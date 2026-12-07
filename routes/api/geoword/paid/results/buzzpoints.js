import getPacketSet from '../../../../../database/geoword/get-packet-set.js';
import getBuzzpoints from '../../../../../database/geoword/paid/results/get-buzzpoints.js';
import validateString from '../../../../validators/string.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  req.query = validateString(req.query, 'packetName');
  const { packetName } = req.query;
  const { userId } = res.locals;

  const set = await getPacketSet(packetName);

  res.json({ buzzpoints: await getBuzzpoints({ packetName, viewerId: userId, setId: set?._id }) });
});

export default router;
