import { escapeRegExp } from '../../shared/string-utils.js';
import { accountInfo } from '../collections.js';

/**
 * Search users by username or email, ignoring case and returning at most 10 results.
 * @param {object} options
 * @param {string} options.query
 * @param {boolean} options.regex - Whether to treat `query` as a regular expression instead of a plain substring.
 * @returns {Promise<{ _id: ObjectId, admin?: boolean, email: string, username: string, verifiedEmail: boolean }[]>}
 */
async function searchUsers ({ query, regex }) {
  const pattern = { $regex: regex ? query : escapeRegExp(query), $options: 'i' };
  return await accountInfo.users.aggregate([
    { $match: { $or: [{ username: pattern }, { email: pattern }] } },
    { $sort: { username: 1 } },
    { $limit: 10 },
    { $project: { admin: 1, email: 1, username: 1, verifiedEmail: 1 } }
  ]).toArray();
}

export default searchUsers;
