import { accountInfo } from '../../collections.js';

async function isStarredBonus (userId, bonusId) {
  const count = await accountInfo.bonusStars.countDocuments({ user_id: userId, bonus_id: bonusId });
  return count > 0;
}

export default isStarredBonus;
