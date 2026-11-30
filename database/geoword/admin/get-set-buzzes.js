import { buzzes, packets, teams, tossups } from '../collections.js';

import getUsername from '../../account-info/get-username.js';

/**
 * @param {ObjectId} setId
 * @returns {Promise<Array<{ packetName: string, division: string, questionNumber: number, answer: string | null, username: string | null, teamName: string | null, celerity: number, duration: number | null, points: number, isCorrect: boolean, givenAnswer: string, active: boolean }>>}
 * every buzz on the set's packets, ordered by packet, division, question number and then celerity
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

  const userIds = new Map(buzzList.map(buzz => [String(buzz.user_id), buzz.user_id]));
  const usernames = new Map(await Promise.all([...userIds].map(async ([key, userId]) => [key, await getUsername(userId)])));

  return buzzList.map(({ packet, division, questionNumber, tossup_id: tossupId, user_id: userId, celerity, points, isCorrect, givenAnswer, active }) => {
    const tossup = tossupsById.get(String(tossupId));
    return {
      packetName: packet.name,
      division,
      questionNumber,
      answer: tossup?.answer_sanitized ?? null,
      username: usernames.get(String(userId)),
      teamName: teamNames.get(String(userId)) ?? null,
      celerity,
      duration: tossup?.duration ?? null,
      points,
      isCorrect,
      givenAnswer,
      active
    };
  });
}

export default getSetBuzzes;
