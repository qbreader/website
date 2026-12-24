import getPacketSet from '../../../../database/geoword/get-packet-set.js';
import setTeamsEnabled from '../../../../database/geoword/set-teams-enabled.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { packetName, enabled } = validate(req.query, { packetName: rules.string(), enabled: rules.boolean() });
  const set = await getPacketSet(packetName);
  const found = set && await setTeamsEnabled(set.name, enabled);
  return res.sendStatus(found ? 200 : 404);
});

export default router;
