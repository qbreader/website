/**
 * Pure functions that turn the response of `/auth/user-stats/wrapped` into the numbers shown on each slide.
 * Nothing in this file touches the DOM, so it can be run (and tested) in Node as well as in the browser.
 */

import { STATS_TIME_ZONE } from '../../../shared/stats-time.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Categories with fewer tossups than this are ignored when picking strongest / weakest categories.
const MIN_CATEGORY_SAMPLE = 10;
// Fewer tossups than this and we don't try to guess a personality.
const MIN_PERSONA_SAMPLE = 25;
const GAMBLER_NEG_RATE = 0.1;
const SNIPER_POWER_RATE = 0.35;
const SPECIALIST_CATEGORY_SHARE = 0.4;
const REGULAR_STREAK_DAYS = 7;

/** Every personality, in the order that `getPersona` checks them. `icon` is a Bootstrap Icons class. */
export const PERSONAS = {
  newcomer: { title: 'The Newcomer', icon: 'bi-stars', requirement: `Under ${MIN_PERSONA_SAMPLE} tossups heard` },
  gambler: { title: 'The Gambler', icon: 'bi-dice-5', requirement: `Negs on ${GAMBLER_NEG_RATE * 100}%+ of tossups` },
  sniper: { title: 'The Sniper', icon: 'bi-bullseye', requirement: `Powers on ${SNIPER_POWER_RATE * 100}%+ of tossups` },
  specialist: { title: 'The Specialist', icon: 'bi-mortarboard', requirement: `${SPECIALIST_CATEGORY_SHARE * 100}%+ of questions in one category` },
  regular: { title: 'The Regular', icon: 'bi-calendar-check', requirement: `A streak of ${REGULAR_STREAK_DAYS}+ days` },
  generalist: { title: 'The Generalist', icon: 'bi-compass', requirement: 'Everyone else' }
};

const dayFormatter = new Intl.DateTimeFormat('en-US', { timeZone: STATS_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });

/**
 * @param {Array<Object>} stats
 * @param {string} key - the numeric field to add up
 * @returns {number}
 */
function sum (stats, key) {
  return stats.reduce((total, stat) => total + (stat[key] ?? 0), 0);
}

/**
 * Converts a date (as an ISO string) to a `YYYY-MM-DD` key for the day it falls on in the stats time zone.
 * @param {string} isoDate
 * @returns {string}
 */
export function getDayKey (isoDate) {
  const parts = Object.fromEntries(dayFormatter.formatToParts(new Date(isoDate)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * @param {string} dayKey - `YYYY-MM-DD`
 * @returns {string} a human-readable date, like "March 2, 2026"
 */
export function formatDayKey (dayKey) {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * @param {string} dayKey - `YYYY-MM-DD`
 * @returns {number} the number of days since the Unix epoch
 */
function toDayNumber (dayKey) {
  const [year, month, day] = dayKey.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

/**
 * @param {Array<Object>} categories - per-category tossup stats (see get-summary-tossup-stats.js)
 */
function computeTossupTotals (categories) {
  const count = sum(categories, 'count');
  const correct = sum(categories, 'numCorrect');
  const negs = sum(categories, '-5s');
  const points = sum(categories, 'totalPoints');
  const superpowers = sum(categories, '20s');
  const powers = sum(categories, '15s');

  return {
    count,
    correct,
    superpowers,
    powers,
    tens: sum(categories, '10s'),
    negs,
    dead: Math.max(count - correct - negs, 0),
    points,
    pptu: count > 0 ? points / count : 0,
    averageCelerity: correct > 0 ? sum(categories, 'totalCorrectCelerity') / correct : 0,
    negRate: count > 0 ? negs / count : 0,
    powerRate: correct > 0 ? (superpowers + powers) / correct : 0
  };
}

/**
 * @param {Array<Object>} categories - per-category bonus stats (see get-summary-bonus-stats.js)
 */
function computeBonusTotals (categories) {
  const count = sum(categories, 'count');
  const points = sum(categories, 'totalPoints');

  return {
    count,
    thirties: sum(categories, '30s'),
    twenties: sum(categories, '20s'),
    tens: sum(categories, '10s'),
    zeros: sum(categories, '0s'),
    points,
    ppb: count > 0 ? points / count : 0
  };
}

/**
 * Computes activity stats from the daily tossup and bonus stats.
 * @param {Array<{ _id: string, count: number }>} tossupDaily
 * @param {Array<{ _id: string, count: number }>} bonusDaily
 * @returns {{ activeDays: number, busiestDay: { dayKey: string, count: number } | null, longestStreak: number }}
 */
export function computeActivity (tossupDaily, bonusDaily) {
  const questionsByDay = new Map();
  for (const { _id, count } of [...tossupDaily, ...bonusDaily]) {
    const dayKey = getDayKey(_id);
    questionsByDay.set(dayKey, (questionsByDay.get(dayKey) ?? 0) + count);
  }

  let busiestDay = null;
  for (const [dayKey, count] of questionsByDay) {
    if (!busiestDay || count > busiestDay.count) { busiestDay = { dayKey, count }; }
  }

  // YYYY-MM-DD keys sort chronologically
  const dayNumbers = [...questionsByDay.keys()].sort().map(toDayNumber);
  let longestStreak = dayNumbers.length > 0 ? 1 : 0;
  let currentStreak = 1;
  for (let i = 1; i < dayNumbers.length; i++) {
    currentStreak = dayNumbers[i] - dayNumbers[i - 1] === 1 ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
  }

  return { activeDays: questionsByDay.size, busiestDay, longestStreak };
}

/**
 * Picks the quizbowl equivalent of a "listening personality". The first matching rule wins.
 * @param {object} stats
 * @param {ReturnType<typeof computeTossupTotals>} stats.tossups
 * @param {Array<{ name: string, share: number }>} stats.topCategories
 * @param {{ longestStreak: number }} stats.activity
 * @returns {{ title: string, blurb: string, icon: string }} `icon` is a Bootstrap Icons class
 */
export function getPersona ({ tossups, topCategories, activity }) {
  if (tossups.count < MIN_PERSONA_SAMPLE) {
    return { ...PERSONAS.newcomer, blurb: 'Every great buzzer starts somewhere. Play more and your personality will reveal itself.' };
  }

  if (tossups.negRate >= GAMBLER_NEG_RATE) {
    return { ...PERSONAS.gambler, blurb: 'You buzz first and worry later. Fortune favors the bold (and sometimes costs five points).' };
  }

  if (tossups.powerRate >= SNIPER_POWER_RATE) {
    return { ...PERSONAS.sniper, blurb: 'You buzz early and you are rarely wrong. Most of your answers land in power.' };
  }

  if (topCategories[0]?.share >= SPECIALIST_CATEGORY_SHARE) {
    return { ...PERSONAS.specialist, blurb: `${topCategories[0].name} is your whole thing, and you are not sorry about it.` };
  }

  if (activity.longestStreak >= REGULAR_STREAK_DAYS) {
    return { ...PERSONAS.regular, blurb: 'You show up, day after day. Consistency is a superpower.' };
  }

  return { ...PERSONAS.generalist, blurb: 'A little of everything. You are ready for whatever the packet throws at you.' };
}

/**
 * @param {Array<{ _id: string | null, count: number, pptu: number }>} groups - tossup or bonus stats grouped by some field
 * @param {number} total - the total number of questions, used to compute each group's share
 * @returns {Array<{ name: string, count: number, share: number, pptu: number }>} the groups, most played first
 */
function rankGroups (groups, total) {
  return groups
    .filter(group => group._id)
    .map(group => ({ name: group._id, count: group.count, share: total > 0 ? group.count / total : 0, pptu: group.pptu ?? group.ppb }))
    .sort((a, b) => b.count - a.count);
}

/**
 * @param {ReturnType<typeof rankGroups>} ranked
 */
function pickStrongestAndWeakest (ranked) {
  const eligible = ranked.filter(group => group.count >= MIN_CATEGORY_SAMPLE);
  if (eligible.length === 0) { return { strongest: null, weakest: null }; }

  const byPptu = [...eligible].sort((a, b) => b.pptu - a.pptu);
  const strongest = byPptu[0];
  const weakest = byPptu[byPptu.length - 1];
  // with only one eligible category, there is no meaningful weakest
  return { strongest, weakest: weakest === strongest ? null : weakest };
}

/**
 * @param {object} data - the JSON response of `/auth/user-stats/wrapped`
 */
export function computeWrapped (data) {
  const { tossups: tossupData, bonuses: bonusData } = data;

  const tossups = computeTossupTotals(tossupData.categories);
  const bonuses = computeBonusTotals(bonusData.categories);
  const topCategories = rankGroups(tossupData.categories, tossups.count);
  const activity = computeActivity(tossupData.daily, bonusData.daily);
  const { strongest, weakest } = pickStrongestAndWeakest(topCategories);

  return {
    allTime: data.allTime,
    year: data.year,
    hasData: tossups.count + bonuses.count > 0,
    tossups,
    bonuses,
    topCategories: topCategories.slice(0, 5),
    strongestCategory: strongest,
    weakestCategory: weakest,
    topSubcategory: rankGroups(tossupData.subcategories, tossups.count)[0] ?? null,
    topSet: rankGroups(tossupData.sets, tossups.count)[0] ?? null,
    topBonusCategory: rankGroups(bonusData.categories, bonuses.count)[0] ?? null,
    bestBuzz: tossupData.bestBuzz,
    activity,
    persona: getPersona({ tossups, topCategories, activity })
  };
}

/**
 * @param {ReturnType<typeof computeWrapped>} wrapped
 * @returns {string} plain text suitable for pasting into a chat
 */
export function buildShareText (wrapped) {
  const { allTime, year, tossups, bonuses, topCategories, persona, activity } = wrapped;
  const lines = [
    `My QBReader Wrapped${allTime ? ' (all time)' : ` ${year}`}`,
    `Persona: ${persona.title}`,
    `${tossups.count.toLocaleString()} tossups, ${tossups.points.toLocaleString()} points, ${tossups.pptu.toFixed(2)} PPTU`,
    `${bonuses.count.toLocaleString()} bonuses, ${bonuses.ppb.toFixed(2)} PPB`
  ];

  if (topCategories.length > 0) {
    lines.push(`Top categories: ${topCategories.slice(0, 3).map(category => category.name).join(', ')}`);
  }

  if (activity.activeDays > 0) {
    lines.push(`${activity.activeDays} active days, longest streak ${activity.longestStreak}`);
  }

  lines.push('https://www.qbreader.org/user/wrapped/');
  return lines.join('\n');
}
