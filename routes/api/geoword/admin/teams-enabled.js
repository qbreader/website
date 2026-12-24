import getPacketSet from '../../../../database/geoword/get-packet-set.js';
import setTeamRegistrationOpen from '../../../../database/geoword/set-team-registration-open.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { enabled } = validate(req.query, { enabled: rules.boolean() });
  const set = await getPacketSet(req.query.packetName);
  const found = set && await setTeamRegistrationOpen(set.name, enabled);
  return res.sendStatus(found ? 200 : 404);
});

export default router;
