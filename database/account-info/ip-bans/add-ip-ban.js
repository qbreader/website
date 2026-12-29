import { ipBans } from '../collections.js';

/**
 * @param {Object} params
 * @param {String} params.ipv4
 */
export default async function addIpBan ({ ipv4 }) {
  await ipBans.updateOne({ ipv4 }, { $set: { ipv4 } }, { upsert: true });
}
