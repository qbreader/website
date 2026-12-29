import { ipBans } from '../collections.js';

import { isIPv6 } from 'net';

/** @param {String} ip */
export default async function addIpBan (ip) {
  const field = isIPv6(ip) ? 'ipv6' : 'ipv4';
  await ipBans.updateOne({ [field]: ip }, { $set: { [field]: ip } }, { upsert: true });
}
