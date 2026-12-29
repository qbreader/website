import { geoword } from '../../collections.js';
import areTeamsEnabled from '../team/are-teams-enabled.js';
import getDivisionChoice from '../get-division-choice.js';

async function getProgress (packetName, userId) {
  const result = await geoword.buzzes.aggregate([
    { $match: { 'packet.name': packetName, user_id: userId } },
    {
      $group: {
        _id: null,
        numberCorrect: { $sum: { $cond: [{ $gt: ['$points', 0] }, 1, 0] } },
        points: { $sum: '$points' },
        totalCorrectCelerity: { $sum: { $cond: [{ $gt: ['$points', 0] }, '$celerity', 0] } },
        tossupsHeard: { $sum: 1 }
      }
    }
  ]).toArray();

  result[0] = result[0] || {};
  const [division, packet, teamsEnabled] = await Promise.all([
    getDivisionChoice(packetName, userId),
    geoword.packets.findOne({ name: packetName }, { projection: { scoring: 1 } }),
    areTeamsEnabled({ packetName })
  ]);
  result[0].division = division;
  result[0].scoring = packet?.scoring;
  result[0].teamsEnabled = teamsEnabled;
  return result[0];
}

export default getProgress;
