import { banIp, clientIp, listBannedIps, unbanIp } from '../../../server/moderation/ip-filter.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';
import { isIPv4 } from 'net';

const router = Router();

router.get('/', (req, res) => {
  return res.json({ ips: listBannedIps() });
});

const addressRules = { ipv4: rules.string(), ipv6: rules.string() };

// TODO: IPv6 bans. One IPv6 address can be spelled several ways, so normalize it before storing and matching.
// TODO: IPv6 users often change addresses within their /64 block, so ban the whole block.
const IPV6_UNSUPPORTED = 'IPv6 bans are not supported yet';

router.put('/', async (req, res) => {
  const { ipv4, ipv6 } = validate(req.query, addressRules);
  if (ipv6) { return res.status(501).send(IPV6_UNSUPPORTED); }
  if (!isIPv4(ipv4)) { return res.status(400).send('Invalid IPv4 address'); }
  if (ipv4 === clientIp(req)) { return res.status(400).send('You cannot ban your own IP address'); }

  await banIp(ipv4);
  return res.sendStatus(200);
});

router.delete('/', async (req, res) => {
  const { ipv4, ipv6 } = validate(req.query, addressRules);
  if (ipv6) { return res.status(501).send(IPV6_UNSUPPORTED); }
  if (!isIPv4(ipv4)) { return res.status(400).send('Invalid IPv4 address'); }

  await unbanIp(ipv4);
  return res.sendStatus(200);
});

export default router;
