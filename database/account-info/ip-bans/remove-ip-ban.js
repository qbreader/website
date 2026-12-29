import { ipBans } from '../collections.js';

/** @param {String} ip */
export default async function removeIpBan (ip) {
  await ipBans.deleteMany({ $or: [{ ipv4: ip }, { ipv6: ip }] });
}
