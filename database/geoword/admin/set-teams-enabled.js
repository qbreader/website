import { sets } from '../collections.js';

/**
 * @returns {Promise<Boolean>} whether the set exists
 */
async function setTeamsEnabled (setName, enabled) {
  const { matchedCount } = await sets.updateOne({ name: setName }, { $set: { 'teams.enabled': enabled } });
  return matchedCount > 0;
}

export default setTeamsEnabled;
