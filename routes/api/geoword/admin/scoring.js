import setPacketScoring from '../../../../database/geoword/admin/set-packet-scoring.js';
import validate, { rules } from '../../../validators/schema.js';
import { SCORING_SCHEMES } from '../../../../shared/geoword-scoring.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { packetName, scoring } = validate(req.query, {
    packetName: rules.string(),
    scoring: rules.enum({ allowedValues: Object.keys(SCORING_SCHEMES), defaultValue: undefined })
  });
  if (scoring === undefined) { return res.sendStatus(400); }

  const result = await setPacketScoring({ packetName, rescore: true, scoring });
  return res.sendStatus(result ? 200 : 404);
});

export default router;
