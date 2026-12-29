import { banIp, clientIp, listBannedIps, unbanIp } from '../../../server/moderation/ip-filter.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';
import { isIP } from 'net';

const router = Router();

router.get('/', (req, res) => {
  return res.json({ ips: listBannedIps() });
});

router.put('/:ip', async (req, res) => {
  const { ip } = validate(req.params, { ip: rules.string() });
  if (!isIP(ip)) { return res.status(400).send('Invalid IP address'); }
  if (ip === clientIp(req)) { return res.status(400).send('You cannot ban your own IP address'); }

  await banIp(ip);
  return res.sendStatus(200);
});

router.delete('/:ip', async (req, res) => {
  const { ip } = validate(req.params, { ip: rules.string() });
  await unbanIp(ip);
  return res.sendStatus(200);
});

export default router;
