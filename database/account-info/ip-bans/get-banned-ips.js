import { ipBans } from '../collections.js';

/** @returns {Promise<String[]>} */
export default async function getBannedIps () {
  const bans = await ipBans.find().toArray();
  return bans.map(ban => ban.ipv4 ?? ban.ipv6);
}
