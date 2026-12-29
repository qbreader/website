import { ipBans } from '../collections.js';

/** @param {String} ip */
export default async function removeIpBan (ip) {
  await ipBans.deleteMany({ ipv4: ip });
}
