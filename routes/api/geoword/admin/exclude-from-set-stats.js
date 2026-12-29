import isAdminById from '../../../../database/account-info/is-admin-by-id.js';
import setPacketExcludedFromSetStats from '../../../../database/geoword/set-packet-excluded-from-set-stats.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  if (!(await isAdminById(res.locals.userId))) { return res.sendStatus(403); }

  const { excluded, packetName } = validate(req.query, { excluded: rules.boolean(), packetName: rules.string() });
  const found = await setPacketExcludedFromSetStats(packetName, excluded);
  return res.sendStatus(found ? 200 : 404);
});

export default router;
