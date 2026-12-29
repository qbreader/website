import { accountInfo } from '../../collections.js';

async function isStarredTossup (userId, tossupId) {
  const count = await accountInfo.tossupStars.countDocuments({ user_id: userId, tossup_id: tossupId });
  return count > 0;
}

export default isStarredTossup;
