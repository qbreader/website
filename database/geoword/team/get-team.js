import { geoword } from '../../collections.js';

/**
 * @param {ObjectId} setId
 * @param {ObjectId} userId
 * @returns {Promise<Object | null>}
 */
async function getTeam (setId, userId) {
  return await geoword.teams.findOne({ 'set._id': setId, members: userId });
}

export default getTeam;
