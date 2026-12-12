// User stats are grouped into days and years in this time zone.
export const STATS_TIME_ZONE = 'America/New_York';
// Eastern time is always on standard time (UTC-5) at the turn of the year.
const NEW_YEAR_UTC_HOUR = 5;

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
 * @returns {{ endDate: Date, startDate: Date }} for `generateMatchDocument`, where `endDate` is the start of the last day included
 */
export function getStatsYearRange (year) {
  return {
    endDate: new Date(Date.UTC(year, 11, 31, NEW_YEAR_UTC_HOUR)),
    startDate: new Date(Date.UTC(year, 0, 1, NEW_YEAR_UTC_HOUR))
  };
}
