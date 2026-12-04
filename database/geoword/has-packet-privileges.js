import { packets } from './collections.js';

import hasSetPrivileges from './has-set-privileges.js';
import isAdminById from '../account-info/is-admin-by-id.js';

/**
 * Admins, and the special users listed on the packet's set (`specialUsers`), get elevated access
 * to a packet: they can reach it while it is unpublished, skip payment, view results early,
 * and their buzzes don't count toward standings. A special user has these privileges for the
 * packets in that set only, and no other admin powers.
 * @param {String} packetName
 * @param {ObjectId} userId
 * @returns {Promise<Boolean>}
 */
async function hasPacketPrivileges (packetName, userId) {
  const packet = await packets.findOne({ name: packetName }, { projection: { set: 1 } });
  if (!packet?.set) {
    return !!userId && await isAdminById(userId);
  }

  return await hasSetPrivileges({ setId: packet.set._id, userId });
}

export default hasPacketPrivileges;
