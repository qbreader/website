import { getStatsYear } from '../../shared/stats-time.js';

const STORAGE_KEY = `wrapped-viewed-${getStatsYear()}`;

export function hasViewedWrapped () {
  return window.localStorage.getItem(STORAGE_KEY) === 'true';
}

export function markWrappedViewed () {
  window.localStorage.setItem(STORAGE_KEY, 'true');
}
