import { ipBans } from '../collections.js';

/** @param {String} ip */
export default async function addIpBan (ip) {
  await ipBans.updateOne({ ipv4: ip }, { $set: { ipv4: ip } }, { upsert: true });
}
