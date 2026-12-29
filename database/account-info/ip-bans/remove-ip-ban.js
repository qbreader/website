import { ipBans } from '../collections.js';

/**
 * @param {Object} params
 * @param {String} params.ipv4
 */
export default async function removeIpBan ({ ipv4 }) {
  await ipBans.deleteMany({ ipv4 });
}
