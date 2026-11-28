import api from '../../scripts/api/index.js';

const FETCHERS = {
  tossups: { starredIdsUrl: '/auth/stars/tossup-ids', getQuestion: api.getTossup, getPacket: api.getPacketTossups },
  bonuses: { starredIdsUrl: '/auth/stars/bonus-ids', getQuestion: api.getBonus, getPacket: api.getPacketBonuses }
};

// the shuffled ids of the starred questions not yet read, by question type
const starredIds = {};

/** Gets starred questions one at a time in a random order, or null if there are none left or they can't be fetched. */
export async function getStarredQuestion (questionType) {
  const { starredIdsUrl, getQuestion } = FETCHERS[questionType];

  if (!starredIds[questionType]) {
    const response = await fetch(starredIdsUrl);
    if (!response.ok) { return null; }
    // random shuffle
    starredIds[questionType] = (await response.json()).sort(() => Math.random() - 0.5);
  }

  if (starredIds[questionType].length === 0) { return null; }
  return await getQuestion(starredIds[questionType].pop());
}

/** Gets a packet's questions of the given types, as an object keyed by question type. */
export async function getPacketQuestions (questionTypes, { setName, packetNumber }) {
  const questions = await Promise.all(questionTypes.map(type => setName ? FETCHERS[type].getPacket(setName, packetNumber ?? 1) : []));
  return Object.fromEntries(questionTypes.map((type, i) => [type, questions[i]]));
}
