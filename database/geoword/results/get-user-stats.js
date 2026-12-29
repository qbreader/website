import { geoword } from '../../collections.js';
import getDivisionChoice from '../get-division-choice.js';
import getBuzzes from '../get-buzzes.js';
import { getRankAssumingCorrect } from '../../../shared/geoword-rank.js';
import getUsername from '../../account-info/get-username.js';

/**
 * @param {String} packetName
 * @param {ObjectId} userId
 */
async function getUserStats (packetName, userId) {
  const division = await getDivisionChoice(packetName, userId);
  const buzzArray = await getBuzzes(packetName, division, userId, true);

  const questionStats = await geoword.buzzes.aggregate([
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

  const divisionBuzzes = await geoword.buzzes.find(
    { 'packet.name': packetName, division, active: true },
    { projection: { _id: 0, questionNumber: 1, celerity: 1, points: 1 } }
  ).toArray();

  const leaderboard = await Promise.all(buzzArray.map(async buzz => {
    const rank = buzz.celerity == null ? null : getRankAssumingCorrect(buzz, divisionBuzzes.filter(other => other.questionNumber === buzz.questionNumber));
    const question = questionStats.find(stats => stats._id === buzz.questionNumber);
    if (!question) {
      return { _id: buzz.questionNumber, bestCelerity: 0, bestUsername: '', averageCorrectCelerity: 0, averagePoints: 0, rank };
    }
    return { ...question, bestUsername: await getUsername(question.bestUserId), rank };
  }));

  return { buzzArray, division, leaderboard };
}

export default getUserStats;
