import validate, { rules } from '../../../validators/schema.js';
import getInvoice from '../../../../database/geoword/admin/get-invoice.js';
import getPaymentAmount from '../../../../database/geoword/admin/get-payment-amount.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const { _id } = validate(req.query, { _id: rules.objectId() });
  if (!_id) { return res.status(400).json({ error: 'Invalid _id' }); }
  const payment = await getInvoice({ _id });
  const amount = payment ? await getPaymentAmount(payment) : 0;
  res.json({ payment, amount });
});

export default router;
