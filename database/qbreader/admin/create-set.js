import { sets } from '../collections.js';

/**
 * @param {object} params
 * @param {number} params.difficulty
 * @param {string} params.setName - starts with the year of the set, e.g. "2024 ACF Fall"
 * @param {boolean} params.standard
 */
export default async function createSet ({ difficulty, setName, standard }) {
  await sets.insertOne({ name: setName, year: parseInt(setName.slice(0, 4)), difficulty, standard });
}
