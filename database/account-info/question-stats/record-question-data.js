import { perBonusData, perTossupData } from '../collections.js';

export async function recordTossupData (userId, { _id, celerity, isCorrect, multiplayer, pointValue }) {
  return await perTossupData.updateOne(
    { _id },
    { $push: { data: { user_id: userId, created: new Date(), celerity, isCorrect, multiplayer, pointValue } } }
  );
}

export async function recordBonusData (userId, { _id, multiplayer, pointsPerPart }) {
  return await perBonusData.updateOne(
    { _id },
    { $push: { data: { user_id: userId, created: new Date(), multiplayer, pointsPerPart } } }
  );
}
