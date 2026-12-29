import { bonuses, tossups } from './collections.js';
import { CATEGORIES, SUBCATEGORIES } from '../../shared/categories.js';
import { DIFFICULTIES, DEFAULT_MIN_YEAR, DEFAULT_MAX_YEAR } from '../../shared/constants.js';
// eslint-disable-next-line no-unused-vars
import * as types from '../../types.js';

function getMatch ({
  difficulties = DIFFICULTIES,
  categories = CATEGORIES,
  subcategories = SUBCATEGORIES,
  alternateSubcategories = [],
  minYear = DEFAULT_MIN_YEAR,
  maxYear = DEFAULT_MAX_YEAR,
  standardOnly
}) {
  const match = { 'set.year': { $gte: minYear, $lte: maxYear } };
  if (difficulties?.length) { match.difficulty = { $in: difficulties }; }
  if (alternateSubcategories?.length) { match.alternate_subcategory = { $in: alternateSubcategories.concat([null]) }; }
  if (categories?.length) { match.category = { $in: categories }; }
  if (subcategories?.length) { match.subcategory = { $in: subcategories }; }
  if (standardOnly) { match['set.standard'] = true; }
  return match;
}

async function sampleQuestions (collection, match, number) {
  const aggregation = [
    { $match: match },
    { $sample: { size: number } },
    { $project: { reports: 0 } }
  ];
  return await collection.aggregate(aggregation).toArray();
}

/**
 * Get random tossups. This is 3-4x faster than using the randomize option in getQuery.
 * Takes the same filters as getRandomBonuses, where a missing or empty array means any value.
 * @param {Object} object - an object containing the parameters
 * @param {number[]} [object.difficulties] - an array of allowed difficulty levels (1-10). Pass a 0-length array, null, or undefined to select any difficulty.
 * @param {string[]} [object.categories] - an array of allowed categories. Pass a 0-length array, null, or undefined to select any category.
 * @param {string[]} [object.subcategories] - an array of allowed subcategories. Pass a 0-length array, null, or undefined to select any subcategory.
 * @param {string[]} [object.alternateSubcategories] - an array of allowed alternate subcategories. Pass a 0-length array, null, or undefined to select any alternate subcategory.
 * @param {number} [object.minYear] - the minimum year to select from. Default: `DEFAULT_MIN_YEAR`.
 * @param {number} [object.maxYear] - the maximum year to select from. Default: `DEFAULT_MAX_YEAR`.
 * @param {boolean} [object.standardOnly=false]
 * @param {number} [object.number=1]
 * @param {boolean} [object.powermarkOnly=false]
 * @returns {Promise<types.Tossup[]>}
 */
export async function getRandomTossups ({ number = 1, powermarkOnly = false, ...filters } = {}) {
  const match = getMatch(filters);
  if (powermarkOnly) { match.question = { $regex: '\\(\\*\\)' }; }
  return await sampleQuestions(tossups, match, number);
}

/**
 * Get random bonuses. Takes the same filters as getRandomTossups.
 * @param {number} [object.number=1]
 * @param {number} [object.bonusLength] - only return bonuses with this many parts
 * @returns {Promise<types.Bonus[]>}
 */
export async function getRandomBonuses ({ bonusLength, number = 1, ...filters } = {}) {
  const match = getMatch(filters);
  if (bonusLength && !isNaN(bonusLength)) {
    const size = parseInt(bonusLength);
    match.parts = { $size: size };
    match.answers_sanitized = { $size: size };
  }
  return await sampleQuestions(bonuses, match, number);
}
