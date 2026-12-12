import { buzzes } from '../../collections.js';
import getDivisionChoice from '../../get-division-choice.js';
import getBuzzes from '../../get-buzzes.js';
import rankBuzz from '../../../../shared/geoword-rank.js';

import getUsername from '../../../account-info/get-username.js';

/**
 * @param {String} packetName
 * @param {ObjectId} userId
 */
async function getUserStats (packetName, userId) {
  const division = await getDivisionChoice(packetName, userId);
  const buzzArray = await getBuzzes(packetName, division, userId, true);

  const questionStats = await buzzes.aggregate([
    { $match: { 'packet.name': packetName, division, active: true } },
    { $addFields: { isCorrect: { $gt: ['$points', 0] } } },
    { $addFields: { correctCelerity: { $cond: ['$isCorrect', '$celerity', undefined] } } },
    { $sort: { correctCelerity: -1 } },
    {
      $group: {
        _id: '$questionNumber',
        bestCelerity: { $max: '$correctCelerity' },
        averageCorrectCelerity: { $avg: '$correctCelerity' },
        averagePoints: { $avg: '$points' },
        bestUserId: { $first: '$user_id' }
      }
    }
  ]).toArray();

  const divisionBuzzes = await buzzes.find(
    { 'packet.name': packetName, division, active: true },
    { projection: { _id: 0, questionNumber: 1, celerity: 1, points: 1 } }
  ).toArray();

  const leaderboard = await Promise.all(buzzArray
    .map(buzz => {
      const rank = rankBuzz(buzz, divisionBuzzes.filter(other => other.questionNumber === buzz.questionNumber));
      const question = questionStats.find(stats => stats._id === buzz.questionNumber);
      return question
        ? { ...question, rank }
        : { _id: buzz.questionNumber, bestCelerity: 0, averageCorrectCelerity: 0, averagePoints: 0, rank };
    })
    .map(async question => ({
      ...question,
      bestUsername: question.bestUserId ? await getUsername(question.bestUserId) : ''
    })));

  return { buzzArray, division, leaderboard };
}

export default getUserStats;
