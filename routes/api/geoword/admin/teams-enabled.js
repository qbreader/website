import getPacketSet from '../../../../database/geoword/packets/get-packet-set.js';
import setTeamsEnabled from '../../../../database/geoword/admin/set-teams-enabled.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { enabled, packetName } = validate(req.query, { enabled: rules.boolean(), packetName: rules.string() });
  const set = await getPacketSet(packetName);
  const found = set && await setTeamsEnabled(set.name, enabled);
  return res.sendStatus(found ? 200 : 404);
});

export default router;
