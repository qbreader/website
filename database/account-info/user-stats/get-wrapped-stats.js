import getBestBuzz from './get-best-buzz.js';
import getBonusGraphStats from './get-bonus-graph-stats.js';
import getSummaryBonusStats from './get-summary-bonus-stats.js';
import getSummaryTossupStats from './get-summary-tossup-stats.js';
import getTossupGraphStats from './get-tossup-graph-stats.js';

import replaceSetIdsWithNames from '../../qbreader/replace-set-ids-with-names.js';

/**
 * Trims a best buzz down to the fields that the wrapped page displays.
 * @param {Object | null} bestBuzz - the output of `getBestBuzz`
 */
function trimBestBuzz (bestBuzz) {
  if (!bestBuzz?.tossup) { return null; }

  const { celerity, created, multiplayer, pointValue, tossup } = bestBuzz;
  return {
    celerity,
    created,
    multiplayer,
    pointValue,
    tossup: {
      answer_sanitized: tossup.answer_sanitized,
      category: tossup.category,
      question_sanitized: tossup.question_sanitized,
      set: tossup.set
    }
  };
}

/**
 * Gets the singleplayer and multiplayer stats shown on the wrapped page.
 * @param {ObjectId} userId
 * @param {Object} query
 * @param {Date | null} query.startDate
 * @param {Date | null} query.endDate
 * @returns {Promise<{ tossups: Object, bonuses: Object }>}
 */
export default async function getWrappedStats (userId, { startDate, endDate }) {
  const query = { includeMultiplayer: true, includeSingleplayer: true, startDate, endDate };

  const [
    bestBuzz, tossupCategories, tossupSubcategories, tossupSets, tossupDaily,
    bonusCategories, bonusSubcategories, bonusSets, bonusDaily
  ] = await Promise.all([
    getBestBuzz(userId, query),
    getSummaryTossupStats(userId, 'category', query),
    getSummaryTossupStats(userId, 'subcategory', query),
    getSummaryTossupStats(userId, 'set_id', query),
    getTossupGraphStats(userId, query),
    getSummaryBonusStats(userId, 'category', query),
    getSummaryBonusStats(userId, 'subcategory', query),
    getSummaryBonusStats(userId, 'set_id', query),
    getBonusGraphStats(userId, query)
  ]);

  const [namedTossupSets, namedBonusSets] = await Promise.all([replaceSetIdsWithNames(tossupSets), replaceSetIdsWithNames(bonusSets)]);

  return {
    tossups: {
      bestBuzz: trimBestBuzz(bestBuzz),
      categories: tossupCategories,
      subcategories: tossupSubcategories,
      sets: namedTossupSets,
      daily: tossupDaily
    },
    bonuses: {
      categories: bonusCategories,
      subcategories: bonusSubcategories,
      sets: namedBonusSets,
      daily: bonusDaily
    }
  };
}
