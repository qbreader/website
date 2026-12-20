import { sets } from './collections.js';

/**
 * @param {String} setName
 * @param {Boolean} enabled - whether team registration is open
 * @returns {Promise<Boolean>} whether the set exists
 */
async function setTeamsEnabled (setName, enabled) {
  const { matchedCount } = await sets.updateOne({ name: setName }, { $set: { 'teams.enabled': enabled } });
  return matchedCount > 0;
}

export default setTeamsEnabled;
