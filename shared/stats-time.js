export const STATS_TIME_ZONE = 'America/New_York';

/**
 * @param {Date} date
 * @param {'year' | 'month'} part
 * @returns {number} that part of the date in the stats time zone
 */
function getStatsDatePart (date, part) {
  return Number(date.toLocaleString('en-US', { timeZone: STATS_TIME_ZONE, [part]: 'numeric' }));
}

/**
 * @example getStatsYear(new Date('2026-12-31T22:00:00-05:00')) // 2026
 */
export function getStatsYear (date = new Date()) {
  return getStatsDatePart(date, 'year');
}

/**
 * Whether links to QBReader Wrapped are shown. The page itself works all year.
 * @example isWrappedSeason(new Date('2026-12-01T12:00:00-05:00')) // true
 */
export function isWrappedSeason (date = new Date()) {
  return getStatsDatePart(date, 'month') === 12;
}

/**
 * @param {number} year
 * @returns {{ startDate: Date, endDate: Date }}
 */
export function getStatsYearRange (year) {
  const newYearUtcHour = 5;
  return {
    startDate: new Date(Date.UTC(year, 0, 1, newYearUtcHour)),
    endDate: new Date(Date.UTC(year, 11, 31, newYearUtcHour))
  };
}
