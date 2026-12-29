import { ipBans } from '../collections.js';

/**
 * @param {Object} params
 * @param {String} params.ipv4
 * @param {String} params.reason - empty if none was given
 */
export default async function addIpBan ({ ipv4, reason }) {
  await ipBans.updateOne({ ipv4 }, { $set: { ipv4, reason } }, { upsert: true });
}
