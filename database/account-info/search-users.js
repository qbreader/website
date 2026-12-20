import { escapeRegExp } from '../../shared/string-utils.js';

import { users } from './collections.js';

const limit = 10;

/**
 * Finds up to 10 users whose username or email matches the query, ignoring case.
 * @param {object} options
 * @param {string} options.query - A substring, or a regular expression if `regex` is true.
 * @param {boolean} options.regex - Whether to treat `query` as a regular expression instead of a plain substring.
 * @returns {Promise<{ _id: ObjectId, admin?: boolean, email: string, username: string, verifiedEmail: boolean }[]>} The first matching users by username, at most 10. Passwords are never included.
 */
async function searchUsers ({ query, regex }) {
  const pattern = { $regex: regex ? query : escapeRegExp(query), $options: 'i' };
  return await users
    .find(
      { $or: [{ username: pattern }, { email: pattern }] },
      { projection: { admin: 1, email: 1, username: 1, verifiedEmail: 1 } }
    )
    .sort({ username: 1 })
    .limit(limit)
    .toArray();
}

export default searchUsers;
