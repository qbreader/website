import { accountInfo } from '../../collections.js';

export default async function recordBonusData (userId, { _id, multiplayer, pointsPerPart }) {
  return await accountInfo.perBonusData.updateOne(
    { _id },
    { $push: { data: { user_id: userId, created: new Date(), multiplayer, pointsPerPart } } }
  );
}
