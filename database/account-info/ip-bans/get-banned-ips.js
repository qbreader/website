import { ipBans } from '../collections.js';

/**
 * @param {'ipv4' | 'ipv6'} type
 * @returns {Promise<String[]>}
 */
export default async function getBannedIps (type) {
  const bans = await ipBans.find({ [type]: { $exists: true } }).toArray();
  return bans.map(ban => ban[type]);
}
