import { qbreader } from '../../collections.js';
import parseSetYear from '../../../shared/parse-set-year.js';

/**
 * @param {object} params
 * @param {number} params.difficulty
 * @param {string} params.setName - starts with the year of the set, e.g. "2024 ACF Fall"
 * @param {boolean} params.standard
 */
export default async function createSet ({ difficulty, setName, standard }) {
  await qbreader.sets.insertOne({ name: setName, year: parseSetYear(setName), difficulty, standard });
}
