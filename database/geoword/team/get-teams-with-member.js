import { geoword } from '../../collections.js';

/**
 * @param {ObjectId} userId
 * @returns {Promise<Array<{ set: { name: string }, teamName: string }>>}
 */
async function getTeamsWithMember (userId) {
  return await geoword.teams.find({ members: userId }, { projection: { _id: 0, 'set.name': 1, teamName: 1 } }).toArray();
}

export default getTeamsWithMember;
