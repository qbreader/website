import { sets } from './collections.js';

/**
 * @returns {Promise<Boolean>} whether the set exists
 */
async function setTeamRegistrationOpen (setName, open) {
  const { matchedCount } = await sets.updateOne({ name: setName }, { $set: { 'teams.enabled': open } });
  return matchedCount > 0;
}

export default setTeamRegistrationOpen;
