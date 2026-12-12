export const STATS_TIME_ZONE = 'America/New_York';

const yearFormatter = new Intl.DateTimeFormat('en-US', { timeZone: STATS_TIME_ZONE, year: 'numeric' });

/**
 * @param {Date} [date]
 * @returns {number} the year that `date` falls in, in the stats time zone
 */
export function getStatsYear (date = new Date()) {
  return Number(yearFormatter.format(date));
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
