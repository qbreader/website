import { ipBans } from '../collections.js';

/**
 * @param {'ipv4' | 'ipv6'} type
 * @returns {Promise<{ ip: String, reason?: String }[]>}
 */
export default async function getIpBans (type) {
  const bans = await ipBans.find({ [type]: { $exists: true } }).toArray();
  return bans.map(ban => ({ ip: ban[type], reason: ban.reason }));
}
