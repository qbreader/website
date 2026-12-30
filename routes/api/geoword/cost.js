import getCost from '../../../database/geoword/payments/get-cost.js';
import isManualPaymentOnly from '../../../database/geoword/payments/is-manual-payment-only.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = validate(req.query, { packetName: rules.string() });
  const [cost, manualOnly] = await Promise.all([getCost(packetName), isManualPaymentOnly(packetName)]);
  res.json({ cost, manualOnly });
});

export default router;
