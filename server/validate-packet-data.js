import { CATEGORY_TO_ALTERNATE_SUBCATEGORIES, CATEGORY_TO_SUBCATEGORY } from '../shared/categories.js';

const MAX_QUESTIONS = 200;

/**
 * @param {unknown} value
 * @returns {boolean} whether `value` is an array of strings
 */
function isStringArray (value) {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

/**
 * @param {object} question
 * @returns {string[]} problems with the category fields of a tossup or bonus
 */
function validateCategories ({ alternate_subcategory: alternateSubcategory, category, subcategory }) {
  if (!(category in CATEGORY_TO_SUBCATEGORY)) { return [`has invalid category ${JSON.stringify(category)}`]; }

  const errors = [];
  if (!CATEGORY_TO_SUBCATEGORY[category].includes(subcategory)) {
    errors.push(`has subcategory ${JSON.stringify(subcategory)}, which is not in ${category}`);
  }
  if (alternateSubcategory && !CATEGORY_TO_ALTERNATE_SUBCATEGORIES[category].includes(alternateSubcategory)) {
    errors.push(`has alternate subcategory ${JSON.stringify(alternateSubcategory)}, which is not in ${category}`);
  }
  return errors;
}

/**
 * @param {object} tossup
 * @returns {string[]}
 */
function validateTossup (tossup) {
  const errors = [];
  for (const field of ['question', 'question_sanitized', 'answer', 'answer_sanitized']) {
    if (typeof tossup[field] !== 'string' || tossup[field].trim() === '') { errors.push(`needs a non-empty string ${field}`); }
  }
  return [...errors, ...validateCategories(tossup)];
}

/**
 * @param {object} bonus
 * @returns {string[]}
 */
function validateBonus (bonus) {
  const errors = [];
  for (const field of ['leadin', 'leadin_sanitized']) {
    if (typeof bonus[field] !== 'string') { errors.push(`needs a string ${field}`); }
  }
  for (const field of ['parts', 'parts_sanitized', 'answers', 'answers_sanitized']) {
    if (!isStringArray(bonus[field]) || bonus[field].length === 0) { errors.push(`needs a non-empty array of strings ${field}`); }
  }
  if (errors.length === 0 && new Set([bonus.parts.length, bonus.parts_sanitized.length, bonus.answers.length, bonus.answers_sanitized.length]).size !== 1) {
    errors.push('needs parts, parts_sanitized, answers and answers_sanitized to have the same length');
  }
  if (bonus.values !== undefined && !(Array.isArray(bonus.values) && bonus.values.every(Number.isFinite))) { errors.push('needs values to be an array of numbers'); }
  if (bonus.difficultyModifiers !== undefined && !isStringArray(bonus.difficultyModifiers)) { errors.push('needs difficultyModifiers to be an array of strings'); }
  return [...errors, ...validateCategories(bonus)];
}

/**
 * Checks that uploaded packet JSON has the shape that `upsertPacket` assumes.
 * @param {unknown} data - the parsed packet, expected to look like `{ tossups: Tossup[], bonuses: Bonus[] }`
 * @returns {string[]} human-readable problems; empty if the packet is valid
 */
export default function validatePacketData (data) {
  if (typeof data !== 'object' || data === null) { return ['The packet must be a JSON object with tossups and bonuses arrays.']; }

  const errors = [];
  for (const [name, validateQuestion] of [['tossups', validateTossup], ['bonuses', validateBonus]]) {
    const questions = data[name];
    if (!Array.isArray(questions)) {
      errors.push(`The packet needs a ${name} array.`);
    } else if (questions.length > MAX_QUESTIONS) {
      errors.push(`The packet has more than ${MAX_QUESTIONS} ${name}.`);
    } else {
      questions.forEach((question, index) => {
        const problems = typeof question === 'object' && question !== null ? validateQuestion(question) : ['must be an object'];
        errors.push(...problems.map(problem => `${name.slice(0, -1)} ${index + 1} ${problem}`));
      });
    }
  }
  return errors;
}
