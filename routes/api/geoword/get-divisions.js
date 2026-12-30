import getDivisions from '../../../database/geoword/packets/get-divisions.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = validate(req.query, { packetName: rules.string() });
  const divisions = await getDivisions(packetName);
  res.json({ divisions });
});

export default router;
