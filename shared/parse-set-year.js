/**
 * @param {string} setName - e.g. "2024 ACF Fall"
 * @returns {number | null} the year that the set name starts with, or null if it doesn't start with one
 */
export default function parseSetYear (setName) {
  const match = setName.match(/^(\d{4}) /);
  return match ? parseInt(match[1]) : null;
}
