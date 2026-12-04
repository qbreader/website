import { buzzes, packets, teams, tossups } from '../collections.js';

import { users } from '../../account-info/collections.js';

/**
 * @param {ObjectId} setId
 * @returns {Promise<Array<{
 *   active: boolean,
 *   answer: string | null,
 *   celerity: number,
 *   division: string,
 *   duration: number | null,
 *   givenAnswer: string,
 *   isCorrect: boolean,
 *   packetName: string,
 *   points: number,
 *   questionNumber: number,
 *   teamName: string | null,
 *   username: string | null
 * }>>} every buzz on the set's packets, ordered by packet, division, question number and then celerity
 */
async function getSetBuzzes (setId) {
  const packetList = await packets.find({ 'set._id': setId }, { projection: { _id: 0, name: 1 } }).toArray();
  const packetFilter = { 'packet.name': { $in: packetList.map(({ name }) => name) } };

  const [buzzList, tossupList, teamList] = await Promise.all([
    buzzes.find(packetFilter, { sort: { 'packet.name': 1, division: 1, questionNumber: 1, celerity: -1 } }).toArray(),
    tossups.find(packetFilter, { projection: { answer_sanitized: 1, duration: 1 } }).toArray(),
    teams.find({ 'set._id': setId }, { projection: { _id: 0, teamName: 1, members: 1 } }).toArray()
  ]);

  const tossupsById = new Map(tossupList.map(tossup => [String(tossup._id), tossup]));
  const teamNames = new Map(teamList.flatMap(({ teamName, members }) => members.map(id => [String(id), teamName])));

  const userList = await users.find({ _id: { $in: buzzList.map(buzz => buzz.user_id) } }, { projection: { username: 1 } }).toArray();
  const usernames = new Map(userList.map(user => [String(user._id), user.username]));

  return buzzList
    .map(buzz => ({ ...buzz, tossup: tossupsById.get(String(buzz.tossup_id)) }))
    .map(({ active, celerity, division, givenAnswer, isCorrect, packet, points, questionNumber, tossup, user_id: userId }) => ({
      active,
      answer: tossup?.answer_sanitized ?? null,
      celerity,
      division,
      duration: tossup?.duration ?? null,
      givenAnswer,
      isCorrect,
      packetName: packet.name,
      points,
      questionNumber,
      teamName: teamNames.get(String(userId)) ?? null,
      username: usernames.get(String(userId)) ?? null
    }));
}

export default getSetBuzzes;
