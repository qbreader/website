import api from '../../scripts/api/index.js';

/**
 * @param {string} idsUrl - returns the ids of the user's starred questions
 * @param {(_id: string) => Promise<object>} getQuestion
 * @returns {() => Promise<object | null>} gets the user's starred questions one at a time in a random order,
 * resolving to null when there are none left or they can't be fetched
 */
function createStarredQuestionGetter (idsUrl, getQuestion) {
  let ids = null;
  return async function () {
    if (ids === null) {
      const response = await fetch(idsUrl);
      if (!response.ok) { return null; }
      ids = await response.json();
      // random shuffle
      ids.sort(() => Math.random() - 0.5);
    }

    if (ids.length === 0) { return null; }
    return await getQuestion(ids.pop());
  };
}

export const getStarredTossup = createStarredQuestionGetter('/auth/stars/tossup-ids', api.getTossup);
export const getStarredBonus = createStarredQuestionGetter('/auth/stars/bonus-ids', api.getBonus);
