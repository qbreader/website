import api from '../../scripts/api/index.js';

// the shuffled ids of the starred questions not yet read, by question type
const starredIds = {};

/** Gets starred questions one at a time in a random order, or null if there are none left or they can't be fetched. */
export async function getStarredQuestion (questionType) {
  const { starredIdsUrl, getQuestion } = {
    tossups: { starredIdsUrl: '/auth/stars/tossup-ids', getQuestion: api.getTossup },
    bonuses: { starredIdsUrl: '/auth/stars/bonus-ids', getQuestion: api.getBonus }
  }[questionType];

  if (!starredIds[questionType]) {
    const response = await fetch(starredIdsUrl);
    if (!response.ok) { return null; }
    // random shuffle
    const ids = await response.json();
    starredIds[questionType] = ids.sort(() => Math.random() - 0.5);
  }

  if (starredIds[questionType].length === 0) { return null; }
  return await getQuestion(starredIds[questionType].pop());
}
