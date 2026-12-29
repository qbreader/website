import { accountInfo } from '../../collections.js';

export default async function recordTossupData (userId, { _id, celerity, isCorrect, multiplayer, pointValue }) {
  return await accountInfo.perTossupData.updateOne(
    { _id },
    { $push: { data: { user_id: userId, created: new Date(), celerity, isCorrect, multiplayer, pointValue } } }
  );
}
