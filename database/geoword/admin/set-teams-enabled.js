import { sets } from '../collections.js';

/**
 * @returns {Promise<Boolean>} whether the set was updated
 */
async function setTeamsEnabled (setName, enabled) {
  const { modifiedCount } = await sets.updateOne({ name: setName }, { $set: { 'teams.enabled': enabled } });
  return modifiedCount > 0;
}

export default setTeamsEnabled;
