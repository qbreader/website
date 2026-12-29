import { qbreader } from '../../collections.js';
// eslint-disable-next-line no-unused-vars
import * as types from '../../../types.js';

/**
 *
 * @param {"wrong-category" | "text-error"} reason
 * @returns {Promise<{tossups: types.Tossup[], bonuses: types.Bonus[]}>}
 */
async function getReports (reason) {
  const [tossupReports, bonusReports] = await Promise.all([
    qbreader.tossups.find({ 'reports.reason': reason }, { sort: { 'set.year': -1 } }).toArray(),
    qbreader.bonuses.find({ 'reports.reason': reason }, { sort: { 'set.year': -1 } }).toArray()
  ]);
  return { tossups: tossupReports, bonuses: bonusReports };
}

export default getReports;
