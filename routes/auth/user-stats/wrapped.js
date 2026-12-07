import getUserId from '../../../database/account-info/get-user-id.js';
import getBestBuzz from '../../../database/account-info/user-stats/get-best-buzz.js';
import getBonusGraphStats from '../../../database/account-info/user-stats/get-bonus-graph-stats.js';
import getSummaryBonusStats from '../../../database/account-info/user-stats/get-summary-bonus-stats.js';
import getSummaryTossupStats from '../../../database/account-info/user-stats/get-summary-tossup-stats.js';
import getTossupGraphStats from '../../../database/account-info/user-stats/get-tossup-graph-stats.js';
import { sets } from '../../../database/qbreader/collections.js';
import validateInt from '../../validators/int.js';

import { Router } from 'express';

const router = Router();

const MIN_WRAPPED_YEAR = 2000;

const setsById = {};
for (const set of await sets.find({}).toArray()) {
  setsById[set._id] = set.name;
}

/**
 * Renames the `_id` of each set stat from a set id to a set name.
 * @param {Object[]} setStats
 */
function nameSets (setStats) {
  for (const stat of setStats) {
    stat._id = setsById[stat._id] || null;
  }
}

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
 * Query parameters:
 * - `year`: a calendar year (UTC), or `all` for all time. Defaults to the current year.
 */
router.get('/', async (req, res) => {
  const currentYear = new Date().getUTCFullYear();
  const allTime = req.query.year === 'all';
  const { year } = validateInt({ year: req.query.year }, 'year', { defaultValue: currentYear, lowerBound: MIN_WRAPPED_YEAR, upperBound: currentYear });

  const query = {
    includeMultiplayer: true,
    includeSingleplayer: true,
    startDate: allTime ? null : new Date(Date.UTC(year, 0, 1)),
    // `endDate` is inclusive, so this covers all of December 31
    endDate: allTime ? null : new Date(Date.UTC(year, 11, 31))
  };

  const userId = await getUserId(req.session.username);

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

  nameSets(tossupSets);
  nameSets(bonusSets);

  res.json({
    year: allTime ? null : year,
    tossups: {
      bestBuzz: trimBestBuzz(bestBuzz),
      categories: tossupCategories,
      subcategories: tossupSubcategories,
      sets: tossupSets,
      daily: tossupDaily
    },
    bonuses: {
      categories: bonusCategories,
      subcategories: bonusSubcategories,
      sets: bonusSets,
      daily: bonusDaily
    }
  });
});

export default router;
