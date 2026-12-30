import getCost from '../../../database/geoword/payments/get-cost.js';
import isManualPaymentOnly from '../../../database/geoword/payments/is-manual-payment-only.js';
import requireUser from '../../require-user.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';
import StripeClass from 'stripe';

const router = Router();
const stripe = new StripeClass(process.env.STRIPE_SECRET_KEY);

router.use(requireUser);

router.post('/', async (req, res) => {
  const { userId } = res.locals;
  const { packetName } = validate(req.body, { packetName: rules.string({ trim: false }) });
  if (!packetName) { return res.status(400).send('Missing packetName'); }
  if (await isManualPaymentOnly(packetName)) {
    return res.status(403).send('This set only accepts manual payments');
  }

  const cost = await getCost(packetName);

  // Create a PaymentIntent with the order amount and currency
  const paymentIntent = await stripe.paymentIntents.create({
    amount: cost, // default $2.50
    currency: 'usd',
    automatic_payment_methods: {
      enabled: true
    },
    metadata: { user_id: String(userId), packetName }
  });

  res.json({ clientSecret: paymentIntent.client_secret });
});

export default router;
