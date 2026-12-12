export const STATS_TIME_ZONE = 'America/New_York';

/**
 * @example getStatsYear(new Date('2026-12-31T22:00:00-05:00')) // 2026
 */
export function getStatsYear (date = new Date()) {
  return Number(date.toLocaleString('en-US', { timeZone: STATS_TIME_ZONE, year: 'numeric' }));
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
