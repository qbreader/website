import { banIp, clientIp, listBannedIps, unbanIp } from '../../../server/moderation/ip-filter.js';
import validate, { rules } from '../../validators/schema.js';

import { Router } from 'express';
import { isIPv4, isIPv6 } from 'net';

const router = Router();

router.get('/', (req, res) => {
  return res.json({ ips: listBannedIps() });
});

function banHandler (isValidIp) {
  return async (req, res) => {
    const { ip } = validate(req.params, { ip: rules.string() });
    if (!isValidIp(ip)) { return res.status(400).send('Invalid IP address'); }
    if (ip === clientIp(req)) { return res.status(400).send('You cannot ban your own IP address'); }

    await banIp(ip);
    return res.sendStatus(200);
  };
}

function unbanHandler (isValidIp) {
  return async (req, res) => {
    const { ip } = validate(req.params, { ip: rules.string() });
    if (!isValidIp(ip)) { return res.status(400).send('Invalid IP address'); }

    await unbanIp(ip);
    return res.sendStatus(200);
  };
}

router.put('/ipv4/:ip', banHandler(isIPv4));
router.put('/ipv6/:ip', banHandler(isIPv6));

router.delete('/ipv4/:ip', unbanHandler(isIPv4));
router.delete('/ipv6/:ip', unbanHandler(isIPv6));

export default router;
